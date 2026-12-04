import type { Design } from '../catalog/types';
import type { Invoice } from '../invoices/types';
import type { Customer, Order } from '../orders/types';
import type { JobSlip, Karigar } from '../production/types';
import type { PurchaseOrder } from '../purchase/types';
import type { Supplier } from '../suppliers/types';

export type SearchKind =
  | 'design'
  | 'order'
  | 'customer'
  | 'supplier'
  | 'purchase'
  | 'invoice'
  | 'job'
  | 'karigar';

export type SearchTarget =
  | { kind: 'design'; designId: string }
  | { kind: 'order'; orderId: string }
  | { kind: 'customer'; customerId: string }
  | { kind: 'supplier'; supplierId: string }
  | { kind: 'purchase'; purchaseId: string }
  | { kind: 'invoice'; invoiceId: string }
  | { kind: 'job'; jobId: string }
  | { kind: 'karigar'; karigarId: string };

export type SearchResult = {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  target: SearchTarget;
};

export type SearchSources = {
  designs: Design[];
  orders: Order[];
  customers: Customer[];
  suppliers: Supplier[];
  purchases: PurchaseOrder[];
  invoices: Invoice[];
  jobs: JobSlip[];
  karigars: Karigar[];
};

export const KIND_LABEL: Record<SearchKind, string> = {
  design: 'Designs',
  order: 'Orders',
  customer: 'Customers',
  supplier: 'Suppliers',
  purchase: 'Purchases',
  invoice: 'Invoices',
  job: 'Job slips',
  karigar: 'Karigars',
};

/** Order the groups are shown in. */
export const KIND_ORDER: readonly SearchKind[] = [
  'design',
  'order',
  'customer',
  'invoice',
  'job',
  'karigar',
  'purchase',
  'supplier',
];

export const MIN_QUERY = 2;
export const MAX_PER_KIND = 5;

const norm = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').trim();

/** Every word typed must appear somewhere in the haystack. */
export function matches(query: string, ...fields: string[]): boolean {
  const words = norm(query).split(' ').filter(Boolean);
  if (words.length === 0) {
    return false;
  }
  const hay = norm(fields.join(' '));
  return words.every(word => hay.includes(word));
}

const place = (city: string, phone: string) =>
  [city, phone].filter(Boolean).join(' · ');

/** Finds records across the app. Needs at least two characters. */
export function searchAll(
  sources: SearchSources,
  query: string,
): SearchResult[] {
  if (norm(query).length < MIN_QUERY) {
    return [];
  }
  const out: SearchResult[] = [];
  const add = (r: SearchResult) => out.push(r);

  for (const d of sources.designs) {
    if (matches(query, d.name, d.tags.join(' '), d.description, d.hsn)) {
      add({
        id: `design:${d.id}`,
        kind: 'design',
        title: d.name,
        subtitle: d.salesPrice ? `₹${d.salesPrice}` : 'No price set',
        target: { kind: 'design', designId: d.id },
      });
    }
  }
  for (const o of sources.orders) {
    const customer = sources.customers.find(c => c.id === o.customerId);
    const name = customer?.name ?? '';
    if (matches(query, o.number, name)) {
      add({
        id: `order:${o.id}`,
        kind: 'order',
        title: o.number,
        subtitle: name || 'Customer removed',
        target: { kind: 'order', orderId: o.id },
      });
    }
  }
  for (const c of sources.customers) {
    if (matches(query, c.name, c.phone, c.city, c.gstin)) {
      add({
        id: `customer:${c.id}`,
        kind: 'customer',
        title: c.name,
        subtitle: place(c.city, c.phone),
        target: { kind: 'customer', customerId: c.id },
      });
    }
  }
  for (const i of sources.invoices) {
    if (matches(query, i.number, i.customerName, i.orderNumber)) {
      add({
        id: `invoice:${i.id}`,
        kind: 'invoice',
        title: i.number,
        subtitle: `${i.customerName} · ${i.orderNumber}`,
        target: { kind: 'invoice', invoiceId: i.id },
      });
    }
  }
  for (const j of sources.jobs) {
    if (matches(query, j.number, j.designName, j.karigarName)) {
      add({
        id: `job:${j.id}`,
        kind: 'job',
        title: j.number,
        subtitle: `${j.designName} · ${j.karigarName}`,
        target: { kind: 'job', jobId: j.id },
      });
    }
  }
  for (const k of sources.karigars) {
    if (matches(query, k.name, k.phone)) {
      add({
        id: `karigar:${k.id}`,
        kind: 'karigar',
        title: k.name,
        subtitle: k.phone,
        target: { kind: 'karigar', karigarId: k.id },
      });
    }
  }
  for (const p of sources.purchases) {
    const supplier = sources.suppliers.find(s => s.id === p.supplierId);
    const name = supplier?.name ?? '';
    if (matches(query, p.number, name)) {
      add({
        id: `purchase:${p.id}`,
        kind: 'purchase',
        title: p.number,
        subtitle: name || 'Supplier removed',
        target: { kind: 'purchase', purchaseId: p.id },
      });
    }
  }
  for (const s of sources.suppliers) {
    if (matches(query, s.name, s.phone, s.city, s.gstin)) {
      add({
        id: `supplier:${s.id}`,
        kind: 'supplier',
        title: s.name,
        subtitle: place(s.city, s.phone),
        target: { kind: 'supplier', supplierId: s.id },
      });
    }
  }
  return out;
}

export type SearchGroup = {
  kind: SearchKind;
  label: string;
  items: SearchResult[];
  more: number;
};

/** Groups results by kind, capped per group, in a fixed order. */
export function groupResults(results: SearchResult[]): SearchGroup[] {
  return KIND_ORDER.flatMap(kind => {
    const all = results.filter(r => r.kind === kind);
    if (all.length === 0) {
      return [];
    }
    return [
      {
        kind,
        label: KIND_LABEL[kind],
        items: all.slice(0, MAX_PER_KIND),
        more: Math.max(0, all.length - MAX_PER_KIND),
      },
    ];
  });
}
