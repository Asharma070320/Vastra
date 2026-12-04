import React, { useMemo } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PersonList from '../../components/PersonList';
import { formatDateTime } from '../../orders/dates';
import type { MoreStackParamList } from '../../navigation/types';
import { sortTickets, STATUS_LABEL } from '../../support/support';
import { useSupport } from '../../support/store';

type Props = NativeStackScreenProps<MoreStackParamList, 'Tickets'>;

export default function TicketsScreen({ navigation }: Props) {
  const { tickets, ready } = useSupport();
  const items = useMemo(
    () =>
      sortTickets(tickets).map(t => ({
        id: t.id,
        name: t.subject,
        sub: [
          t.number,
          STATUS_LABEL[t.status],
          t.category,
          formatDateTime(t.updatedAt),
        ].join(' · '),
      })),
    [tickets],
  );

  return (
    <PersonList
      title="My Tickets"
      onBack={() => navigation.goBack()}
      items={items}
      ready={ready}
      noun="ticket"
      searchPlaceholder="Search by subject, number or status"
      onSelect={id => navigation.navigate('TicketDetail', { ticketId: id })}
      onAdd={() => navigation.navigate('NewTicket')}
    />
  );
}
