import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import { addMessage, buildTicket, withStatus } from './support';
import type { Attachment, NewTicket, Ticket, TicketStatus } from './types';

const SUPPORT_KEY = 'vastra.support.v1';

type SupportState = {
  ready: boolean;
  tickets: Ticket[];
  createTicket: (input: NewTicket) => Promise<Ticket>;
  reply: (
    ticketId: string,
    text: string,
    attachment?: Attachment,
  ) => Promise<void>;
  setStatus: (ticketId: string, status: TicketStatus) => Promise<void>;
};

const [SupportContextProvider, useSupport] =
  createRequiredContext<SupportState>('Support');

export { useSupport };

export function SupportProvider({ children }: { children: React.ReactNode }) {
  const { items, ready, update } = useStoredList<Ticket>(SUPPORT_KEY);

  const createTicket = useCallback(
    async (input: NewTicket) => {
      let created!: Ticket;
      await update(current => {
        created = buildTicket(
          input,
          current,
          { ticket: newId('t'), message: newId('m') },
          Date.now(),
        );
        return [created, ...current];
      });
      return created;
    },
    [update],
  );

  const reply = useCallback(
    (ticketId: string, text: string, attachment?: Attachment) =>
      update(current =>
        current.map(t =>
          t.id === ticketId
            ? addMessage(t, {
                id: newId('m'),
                text,
                at: Date.now(),
                ...(attachment ? { attachment } : {}),
              })
            : t,
        ),
      ),
    [update],
  );

  const setStatus = useCallback(
    (ticketId: string, status: TicketStatus) =>
      update(current =>
        current.map(t =>
          t.id === ticketId ? withStatus(t, status, Date.now()) : t,
        ),
      ),
    [update],
  );

  const value = useMemo(
    () => ({ ready, tickets: items, createTicket, reply, setStatus }),
    [ready, items, createTicket, reply, setStatus],
  );

  return (
    <SupportContextProvider value={value}>{children}</SupportContextProvider>
  );
}
