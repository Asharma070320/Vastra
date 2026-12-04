import type {
  Attachment,
  NewTicket,
  Ticket,
  TicketMessage,
  TicketStatus,
} from './types';

export const SUBJECT_MAX = 80;
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 1000;

export const STATUS_LABEL: Record<TicketStatus, string> = {
  open: 'Open',
  closed: 'Closed',
};

export type TicketErrors = Partial<Record<'subject' | 'message', string>>;

export function validateTicket(input: NewTicket): TicketErrors {
  const errors: TicketErrors = {};
  const subject = input.subject.trim();
  if (!subject) {
    errors.subject = 'Subject is required';
  } else if (subject.length > SUBJECT_MAX) {
    errors.subject = `Keep it within ${SUBJECT_MAX} characters`;
  }
  const message = input.message.trim();
  if (message.length < MESSAGE_MIN) {
    errors.message = `Tell us a little more (at least ${MESSAGE_MIN} characters)`;
  } else if (message.length > MESSAGE_MAX) {
    errors.message = `Keep it within ${MESSAGE_MAX} characters`;
  }
  return errors;
}

/** What is wrong with a reply, or null when it can be sent. */
export function validateReply(
  text: string,
  attachment?: Attachment,
): string | null {
  const trimmed = text.trim();
  if (!trimmed && !attachment) {
    return 'Write a message first';
  }
  return trimmed.length > MESSAGE_MAX
    ? `Keep it within ${MESSAGE_MAX} characters`
    : null;
}

/** "T-1001" for the first ticket, then one more than the highest so far. */
export function nextTicketNumber(tickets: readonly Ticket[]): string {
  const highest = tickets.reduce((max, t) => {
    const n = Number(t.number.replace(/^T-/, ''));
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 1000);
  return `T-${highest + 1}`;
}

export function buildTicket(
  input: NewTicket,
  tickets: readonly Ticket[],
  ids: { ticket: string; message: string },
  now: number,
): Ticket {
  return {
    id: ids.ticket,
    number: nextTicketNumber(tickets),
    subject: input.subject.trim(),
    category: input.category,
    status: 'open',
    createdAt: now,
    updatedAt: now,
    messages: [
      {
        id: ids.message,
        text: input.message.trim(),
        at: now,
        ...(input.attachment ? { attachment: input.attachment } : {}),
      },
    ],
  };
}

/** Adds a message. A reply on a closed ticket reopens it. */
export function addMessage(ticket: Ticket, message: TicketMessage): Ticket {
  return {
    ...ticket,
    status: 'open',
    updatedAt: message.at,
    messages: [...ticket.messages, { ...message, text: message.text.trim() }],
  };
}

export function withStatus(
  ticket: Ticket,
  status: TicketStatus,
  now: number,
): Ticket {
  return ticket.status === status
    ? ticket
    : { ...ticket, status, updatedAt: now };
}

/** Open tickets first, then the most recently active. */
export function sortTickets(tickets: readonly Ticket[]): Ticket[] {
  return [...tickets].sort(
    (a, b) =>
      Number(b.status === 'open') - Number(a.status === 'open') ||
      b.updatedAt - a.updatedAt,
  );
}

export const openCount = (tickets: readonly Ticket[]): number =>
  tickets.filter(t => t.status === 'open').length;

export type Faq = { id: string; question: string; answer: string };

export const FAQS: readonly Faq[] = [
  {
    id: 'order-create',
    question: 'How do I create an order?',
    answer:
      'Open the Orders tab, tap the + button, pick a customer, add designs with quantities and save. The order starts as pending until it is approved.',
  },
  {
    id: 'order-approve',
    question: 'Who can approve or cancel an order?',
    answer:
      'Only people whose role allows it. The owner can approve and cancel. Sales staff can create and cancel but not approve.',
  },
  {
    id: 'stock-record',
    question: 'How do I record stock coming in or going out?',
    answer:
      'Open the Inventory tab, choose a design and tap Record movement. Pick inward, outward, transfer or adjustment, enter the quantity and save.',
  },
  {
    id: 'stock-count',
    question: 'How does a stock count work?',
    answer:
      'Start a count for a warehouse, enter the counted quantity for each design, and submit it. The owner approves it before stock is changed.',
  },
  {
    id: 'invoice-create',
    question: 'How do I make an invoice?',
    answer:
      'Go to More > Invoices and tap +. Pick an order that has dispatched pieces not yet billed. GST and discount come from the order, and the due date from your credit days in Settings.',
  },
  {
    id: 'payment-record',
    question: 'How do I record a payment?',
    answer:
      'Open the invoice and tap Record payment. Choose cash, UPI, bank, cheque or other. UPI, bank and cheque need a reference. Part payments are allowed.',
  },
  {
    id: 'gst-default',
    question: 'Can I change the default GST or credit days?',
    answer:
      'Yes, if you are the owner. Go to More > Settings > Business defaults. New orders, purchase orders and invoices start with these values.',
  },
  {
    id: 'mpin-change',
    question: 'How do I change my MPIN?',
    answer:
      'Go to More > Settings > Change MPIN. Enter your current MPIN, then the new one twice. Avoid easy codes like 123456.',
  },
  {
    id: 'mpin-forgot',
    question: 'I forgot my MPIN.',
    answer:
      'On the MPIN screen tap "Forgot MPIN? Login with OTP". After the OTP you can set a new MPIN.',
  },
  {
    id: 'employee-add',
    question: 'How do I add an employee?',
    answer:
      'Go to More > Employees and tap +. Enter the name and 10-digit mobile number, then choose a role and branch. Only the owner can do this.',
  },
];

/** FAQs whose question or answer contains every word typed. */
export function searchFaqs(query: string): readonly Faq[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return FAQS;
  }
  return FAQS.filter(faq => {
    const text = `${faq.question} ${faq.answer}`.toLowerCase();
    return words.every(word => text.includes(word));
  });
}
