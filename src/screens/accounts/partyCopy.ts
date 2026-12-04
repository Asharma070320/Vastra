export type LedgerParty = 'customer' | 'karigar';

/** The words that change between the customer and karigar ledgers. */
export const PARTY_COPY = {
  customer: {
    title: 'Customer ledger',
    search: 'Search customers',
    empty: 'No customer has been billed yet',
    increase: 'Billed',
    decrease: 'Received',
    due: 'to receive',
    advance: 'paid in advance',
  },
  karigar: {
    title: 'Karigar ledger',
    search: 'Search karigars',
    empty: 'No karigar has earned or been paid yet',
    increase: 'Earned',
    decrease: 'Paid',
    due: 'to pay',
    advance: 'advance given',
  },
} as const;
