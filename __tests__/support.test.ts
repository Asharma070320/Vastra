import {
  addMessage,
  buildTicket,
  FAQS,
  nextTicketNumber,
  openCount,
  searchFaqs,
  sortTickets,
  validateReply,
  validateTicket,
  withStatus,
} from '../src/support/support';
import type { NewTicket, Ticket } from '../src/support/types';

const input: NewTicket = {
  subject: 'Invoice total looks wrong',
  category: 'Billing',
  message: 'GST on INV-1002 is not 12 percent.',
};
const make = (n: number, over: Partial<Ticket> = {}): Ticket => ({
  ...buildTicket(
    input,
    Array.from({ length: n - 1001 }, (_, i) => ({
      number: `T-${1001 + i}`,
    })) as Ticket[],
    { ticket: `t${n}`, message: `m${n}` },
    1000 * n,
  ),
  ...over,
});

describe('support tickets', () => {
  it('needs a subject and a real message', () => {
    expect(validateTicket(input)).toEqual({});
    expect(validateTicket({ ...input, subject: '  ' }).subject).toBeDefined();
    expect(validateTicket({ ...input, message: 'help' }).message).toBeDefined();
    expect(
      validateTicket({ ...input, subject: 'x'.repeat(81) }).subject,
    ).toBeDefined();
    expect(
      validateTicket({ ...input, message: 'x'.repeat(1001) }).message,
    ).toBeDefined();
  });

  it('checks a reply', () => {
    expect(validateReply('   ')).not.toBeNull();
    expect(validateReply('x'.repeat(1001))).not.toBeNull();
    expect(validateReply('Thanks')).toBeNull();
  });

  it('numbers tickets from T-1001', () => {
    expect(nextTicketNumber([])).toBe('T-1001');
    expect(nextTicketNumber([make(1001), make(1002)])).toBe('T-1003');
  });

  it('starts open with the description as the first message', () => {
    const ticket = buildTicket(
      { ...input, subject: '  Spaced  ' },
      [],
      { ticket: 't', message: 'm' },
      5,
    );
    expect(ticket).toMatchObject({
      number: 'T-1001',
      subject: 'Spaced',
      status: 'open',
      createdAt: 5,
      updatedAt: 5,
    });
    expect(ticket.messages).toEqual([{ id: 'm', text: input.message, at: 5 }]);
  });

  it('adds replies in order and reopens a closed ticket', () => {
    const closed = withStatus(make(1001), 'closed', 50);
    expect(closed).toMatchObject({ status: 'closed', updatedAt: 50 });
    const replied = addMessage(closed, {
      id: 'm2',
      text: ' Still wrong ',
      at: 90,
    });
    expect(replied.status).toBe('open');
    expect(replied.updatedAt).toBe(90);
    expect(replied.messages.map(m => m.text)).toEqual([
      input.message,
      'Still wrong',
    ]);
  });

  it('does not touch a ticket whose status is unchanged', () => {
    const ticket = make(1001);
    expect(withStatus(ticket, 'open', 99)).toBe(ticket);
  });

  it('lists open tickets first, newest activity first', () => {
    const a = make(1001, { updatedAt: 10 });
    const b = make(1002, { updatedAt: 30 });
    const c = make(1003, { updatedAt: 99, status: 'closed' });
    expect(sortTickets([a, c, b]).map(t => t.number)).toEqual([
      'T-1002',
      'T-1001',
      'T-1003',
    ]);
    expect(openCount([a, b, c])).toBe(2);
  });
});

describe('support FAQs', () => {
  it('has unique ids', () => {
    expect(new Set(FAQS.map(f => f.id)).size).toBe(FAQS.length);
  });

  it('shows all when nothing is typed', () => {
    expect(searchFaqs('  ')).toHaveLength(FAQS.length);
  });

  it('finds by any word in question or answer, all words needed', () => {
    expect(searchFaqs('mpin').length).toBeGreaterThan(1);
    expect(searchFaqs('FORGOT mpin').map(f => f.id)).toEqual(['mpin-forgot']);
    expect(searchFaqs('zzzz')).toEqual([]);
  });
});

describe('attachments', () => {
  const file = { name: 'bill.pdf', uri: 'file:///bill.pdf' };

  it('lets a reply be just a file', () => {
    expect(validateReply('', file)).toBeNull();
    expect(validateReply('')).not.toBeNull();
  });

  it('keeps the attachment on the first message of a new ticket', () => {
    const ticket = buildTicket(
      {
        subject: 'Bill',
        category: 'Billing',
        message: 'Please check this bill',
        attachment: file,
      },
      [],
      { ticket: 't1', message: 'm1' },
      1,
    );
    expect(ticket.messages[0].attachment).toEqual(file);
  });

  it('leaves older tickets without one', () => {
    const ticket = buildTicket(
      { subject: 'Hi', category: 'Other', message: 'A longer message' },
      [],
      { ticket: 't1', message: 'm1' },
      1,
    );
    expect(ticket.messages[0].attachment).toBeUndefined();
  });
});
