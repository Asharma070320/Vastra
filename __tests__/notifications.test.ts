import {
  buildNotifications,
  DEFAULT_PREFS,
  MAX_READ_IDS,
  normalizePrefs,
  normalizeRead,
  sortNotifications,
  timeAgo,
  trimRead,
  unreadCount,
  visibleNotifications,
} from '../src/notifications/notifications';
import type { NotificationSources } from '../src/notifications/notifications';
import type { AppNotification } from '../src/notifications/types';

const today = new Date(2026, 11, 4, 12, 0);
const DAY = 24 * 60 * 60 * 1000;

const empty = (): NotificationSources => ({
  orders: [],
  purchases: [],
  counts: [],
  entries: [],
  designs: [],
  invoices: [],
  payments: [],
  jobs: [],
  packages: [],
  subscription: {
    plan: 'Business',
    startedOn: '2026-01-01',
    renewsOn: '2027-01-20',
    limits: { employees: 10, branches: 2 },
  },
});

const build = (patch: Partial<NotificationSources>) =>
  buildNotifications({ ...empty(), ...patch }, today);

const order = (over: object = {}) =>
  ({
    id: 'o1',
    number: 'SO-1001',
    customerName: 'Asha Textiles',
    status: 'pending',
    createdAt: 1000,
    lines: [{ designId: 'd1', name: 'Kurta', qty: 10, rate: 100 }],
    ...over,
  } as never);

const invoice = (over: object = {}) =>
  ({
    id: 'i1',
    number: 'INV-1001',
    customerName: 'Asha Textiles',
    status: 'issued',
    dueDate: '2026-12-01',
    discountPercent: 0,
    gstPercent: 0,
    lines: [{ designId: 'd1', name: 'Kurta', qty: 10, rate: 100 }],
    ...over,
  } as never);

describe('buildNotifications', () => {
  it('has nothing when everything is fine', () => {
    expect(build({})).toEqual([]);
  });

  it('asks for approval of pending orders only', () => {
    const items = build({
      orders: [order(), order({ id: 'o2', status: 'approved' })],
    });
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: 'approval:order:o1',
      category: 'approvals',
      target: { kind: 'order', orderId: 'o1' },
    });
  });

  it('asks for approval of pending purchases and stock counts', () => {
    const items = build({
      purchases: [
        {
          id: 'p1',
          number: 'PO-1001',
          supplierName: 'Mill',
          status: 'pending',
          createdAt: 5,
        },
        {
          id: 'p2',
          number: 'PO-1002',
          supplierName: 'Mill',
          status: 'received',
          createdAt: 5,
        },
      ] as never,
      counts: [
        { id: 'c1', number: 'SC-1001', status: 'pending', createdAt: 6 },
        { id: 'c2', number: 'SC-1002', status: 'approved', createdAt: 6 },
      ] as never,
    });
    expect(items.map(i => i.id).sort()).toEqual([
      'approval:count:c1',
      'approval:purchase:p1',
    ]);
  });

  it('flags designs below their minimum, out of stock as high', () => {
    const designs = [
      { id: 'a', name: 'Kurta', minStock: '10', createdAt: 1 },
      { id: 'b', name: 'Saree', minStock: '10', createdAt: 2 },
      { id: 'c', name: 'Dupatta', minStock: '', createdAt: 3 },
      { id: 'd', name: 'Lehenga', minStock: '5', createdAt: 4 },
    ] as never;
    const entries = [
      { designId: 'a', bucket: 'available', delta: 4, at: 50 },
      { designId: 'd', bucket: 'available', delta: 9, at: 60 },
    ] as never;
    const items = build({ designs, entries });
    expect(items.map(i => [i.id, i.priority])).toEqual([
      ['stock:a', 'medium'],
      ['stock:b', 'high'],
    ]);
    expect(items[0].at).toBe(50);
    expect(items[1].title).toBe('Saree is out of stock');
  });

  it('flags overdue and soon-due invoices, not paid or far ones', () => {
    const items = build({
      invoices: [
        invoice(),
        invoice({ id: 'i2', number: 'INV-1002', dueDate: '2026-12-06' }),
        invoice({ id: 'i3', number: 'INV-1003', dueDate: '2026-12-30' }),
        invoice({ id: 'i4', number: 'INV-1004', status: 'cancelled' }),
        invoice({ id: 'i5', number: 'INV-1005' }),
      ],
      payments: [{ id: 'p', invoiceId: 'i5', amount: 1000 }] as never,
    });
    expect(items.map(i => [i.id, i.priority])).toEqual([
      ['payment:overdue:i1', 'high'],
      ['payment:due:i2', 'medium'],
    ]);
    expect(items[0].body).toContain('1,000');
  });

  it('flags late jobs that are still running', () => {
    const job = (id: string, status: string, dueDate: string) => ({
      id,
      number: `JS-${id}`,
      designName: 'Kurta',
      karigarName: 'Ravi',
      status,
      dueDate,
    });
    const items = build({
      jobs: [
        job('1', 'in_progress', '2026-12-01'),
        job('2', 'completed', '2026-12-01'),
        job('3', 'open', '2026-12-20'),
        job('4', 'open', ''),
      ] as never,
    });
    expect(items.map(i => i.id)).toEqual(['production:overdue:1']);
  });

  it('flags orders that are packed and waiting to go', () => {
    const items = build({
      orders: [order({ status: 'approved' })],
      packages: [
        { id: 'k1', orderId: 'o1', status: 'packed', createdAt: 70, items: [] },
        { id: 'k2', orderId: 'o1', status: 'packed', createdAt: 90, items: [] },
      ] as never,
    });
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: 'dispatch:o1',
      category: 'dispatch',
      at: 90,
    });
  });

  it('warns when the plan is ending or has ended', () => {
    const sub = (renewsOn: string) => ({
      ...empty().subscription,
      renewsOn,
    });
    expect(build({ subscription: sub('2026-12-10') })[0]).toMatchObject({
      id: 'subscription:expiring',
      priority: 'medium',
    });
    expect(build({ subscription: sub('2026-12-01') })[0]).toMatchObject({
      id: 'subscription:expired',
      priority: 'high',
    });
  });
});

describe('ordering, filtering and counting', () => {
  const n = (
    id: string,
    priority: AppNotification['priority'],
    at: number,
    category: AppNotification['category'] = 'stock',
  ): AppNotification => ({
    id,
    category,
    priority,
    title: id,
    body: '',
    at,
    target: { kind: 'counts' },
  });
  const items = [
    n('old-high', 'high', 1),
    n('new-high', 'high', 9),
    n('new-med', 'medium', 8, 'payments'),
    n('read-high', 'high', 50),
  ];
  const read = new Set(['read-high']);

  it('puts unread first, then urgent, then newest', () => {
    expect(sortNotifications(items, read).map(i => i.id)).toEqual([
      'new-high',
      'old-high',
      'new-med',
      'read-high',
    ]);
  });

  it('hides categories that are switched off', () => {
    const prefs = { ...DEFAULT_PREFS, payments: false };
    expect(visibleNotifications(items, prefs).map(i => i.id)).not.toContain(
      'new-med',
    );
  });

  it('counts unread', () => {
    expect(unreadCount(items, read)).toBe(3);
    expect(unreadCount([], read)).toBe(0);
  });

  it('does not change the list it was given', () => {
    const copy = [...items];
    sortNotifications(items, read);
    expect(items).toEqual(copy);
  });
});

describe('saved values', () => {
  it('fills in missing or odd preferences', () => {
    expect(normalizePrefs(null)).toEqual(DEFAULT_PREFS);
    expect(
      normalizePrefs({ stock: false, payments: 'no', extra: true }),
    ).toEqual({ ...DEFAULT_PREFS, stock: false });
  });

  it('keeps only text ids and only the newest ones', () => {
    expect(normalizeRead(['a', 1, null, 'b'])).toEqual(['a', 'b']);
    expect(normalizeRead('nope')).toEqual([]);
    const many = Array.from({ length: MAX_READ_IDS + 5 }, (_, i) => `id${i}`);
    const kept = trimRead(many);
    expect(kept).toHaveLength(MAX_READ_IDS);
    expect(kept[kept.length - 1]).toBe(`id${MAX_READ_IDS + 4}`);
  });
});

describe('timeAgo', () => {
  const now = today.getTime();
  it('words the gap', () => {
    expect(timeAgo(now - 20000, now)).toBe('Just now');
    expect(timeAgo(now - 5 * 60000, now)).toBe('5 min ago');
    expect(timeAgo(now - 3 * 3600000, now)).toBe('3 h ago');
    expect(timeAgo(now - DAY, now)).toBe('1 day ago');
    expect(timeAgo(now - 4 * DAY, now)).toBe('4 days ago');
    expect(timeAgo(new Date(2026, 9, 1).getTime(), now)).toBe('01/10/2026');
  });
});
