import {
  availableActions,
  canConvert,
  canEdit,
  formFrom,
  revise,
  isExpired,
  nextQuotationNumber,
  quotationTotal,
  toNewOrder,
  validateQuotation,
} from '../src/quotations/quotations';
import type { Quotation } from '../src/quotations/types';

const q = (over: Partial<Quotation> = {}): Quotation => ({
  id: 'q1',
  number: 'QT-1001',
  customerId: 'c1',
  customerName: 'Ravi',
  lines: [{ designId: 'd1', name: 'Saree', qty: 10, rate: 100 }],
  discountPercent: 0,
  gstPercent: 5,
  validUntil: '2026-12-20',
  notes: '',
  status: 'draft',
  createdAt: 1,
  ...over,
});

describe('quotations', () => {
  it('numbers from QT-1001', () => {
    expect(nextQuotationNumber([])).toBe('QT-1001');
    expect(nextQuotationNumber([q()])).toBe('QT-1002');
  });

  it('totals with GST', () => {
    expect(quotationTotal(q())).toBe(1050);
  });

  it('offers actions by status', () => {
    expect(availableActions('draft')).toEqual(['send']);
    expect(availableActions('sent')).toEqual(['accept', 'reject']);
    expect(availableActions('converted')).toEqual([]);
  });

  it('expires only unanswered offers past their date', () => {
    expect(isExpired(q(), '2026-12-21')).toBe(true);
    expect(isExpired(q(), '2026-12-20')).toBe(false);
    expect(isExpired(q({ status: 'accepted' }), '2026-12-21')).toBe(false);
  });

  it('converts only live, unconverted offers', () => {
    expect(canConvert(q(), '2026-12-10')).toBe(true);
    expect(canConvert(q({ status: 'rejected' }), '2026-12-10')).toBe(false);
    expect(canConvert(q({ status: 'converted' }), '2026-12-10')).toBe(false);
    expect(canConvert(q(), '2026-12-25')).toBe(false);
  });

  it('turns into an order at the quoted prices', () => {
    const order = toNewOrder(q({ notes: 'rush' }));
    expect(order.lines).toEqual(q().lines);
    expect(order.notes).toContain('QT-1001');
    expect(order.deliveryDate).toBe('');
  });

  it('needs customer, priced designs and a valid date', () => {
    const today = new Date(2026, 11, 4);
    const bad = validateQuotation(
      {
        customer: null,
        lines: [],
        discount: '',
        gst: '5',
        validText: 'x',
        notes: '',
      },
      today,
    );
    expect(Object.keys(bad).sort()).toEqual([
      'customer',
      'lines',
      'validUntil',
    ]);
  });
});

describe('editing a quotation', () => {
  it('allows it only before an answer', () => {
    expect(canEdit(q({ status: 'draft' }))).toBe(true);
    expect(canEdit(q({ status: 'sent' }))).toBe(true);
    expect(canEdit(q({ status: 'accepted' }))).toBe(false);
    expect(canEdit(q({ status: 'rejected' }))).toBe(false);
    expect(canEdit(q({ status: 'converted' }))).toBe(false);
  });

  it('fills the form from the saved quotation', () => {
    const form = formFrom(q({ discountPercent: 10, notes: 'Rush' }), null);
    expect(form).toMatchObject({
      discount: '10',
      gst: '5',
      validText: '20/12/2026',
      notes: 'Rush',
    });
    expect(form.lines).toHaveLength(1);
  });

  it('shows no discount as empty', () => {
    expect(formFrom(q(), null).discount).toBe('');
  });
});

describe('revising a quotation', () => {
  const input = {
    customerId: 'c1',
    customerName: 'Ravi',
    lines: [{ designId: 'd1', name: 'Saree', qty: 20, rate: 90 }],
    discountPercent: 0,
    gstPercent: 5,
    validUntil: '2026-12-31',
    notes: 'New price',
  };

  it('keeps what the customer saw when a sent offer changes', () => {
    const next = revise(q({ status: 'sent' }), input, 99);
    expect(next.status).toBe('draft');
    expect(next.revision).toBe(2);
    expect(next.revisions).toHaveLength(1);
    expect(next.revisions?.[0]).toMatchObject({
      revision: 1,
      replacedAt: 99,
      notes: '',
    });
    expect(next.lines[0].qty).toBe(20);
  });

  it('numbers later revisions on from the last', () => {
    const second = revise(q({ status: 'sent' }), input, 1);
    const third = revise({ ...second, status: 'sent' }, input, 2);
    expect(third.revision).toBe(3);
    expect(third.revisions?.map(r => r.revision)).toEqual([1, 2]);
  });

  it('does not count a draft edit as a revision', () => {
    const next = revise(q({ status: 'draft' }), input, 1);
    expect(next.revision).toBe(1);
    expect(next.revisions).toBeUndefined();
  });
});
