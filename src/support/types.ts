export const TICKET_CATEGORIES = [
  'Orders',
  'Stock',
  'Billing',
  'Account',
  'Other',
] as const;

export type TicketCategory = (typeof TICKET_CATEGORIES)[number];
export type TicketStatus = 'open' | 'closed';

export type TicketMessage = {
  id: string;
  text: string;
  at: number;
};

export type Ticket = {
  id: string;
  /** Shown to people, e.g. "T-1001". */
  number: string;
  subject: string;
  category: TicketCategory;
  status: TicketStatus;
  createdAt: number;
  /** When the last message was added or the status last changed. */
  updatedAt: number;
  /** What the user wrote, oldest first. The first is the description. */
  messages: TicketMessage[];
};

export type NewTicket = {
  subject: string;
  category: TicketCategory;
  message: string;
};
