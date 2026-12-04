import React, { useMemo } from 'react';
import PersonList from '../../components/PersonList';
import { useOrders } from '../../orders/store';
import type { Customer } from '../../orders/types';

type Props = {
  title: string;
  onBack: () => void;
  onSelect: (customer: Customer) => void;
  onAdd: () => void;
};

/** Searchable customer list. Used to browse customers and to pick one. */
export default function CustomerPicker({
  title,
  onBack,
  onSelect,
  onAdd,
}: Props) {
  const { customers, ready } = useOrders();
  const items = useMemo(
    () =>
      customers.map(c => ({
        id: c.id,
        name: c.name,
        sub: [c.city, c.phone].filter(Boolean).join(' · '),
      })),
    [customers],
  );

  return (
    <PersonList
      title={title}
      onBack={onBack}
      items={items}
      ready={ready}
      noun="customer"
      searchPlaceholder="Search by name, city or phone"
      onSelect={id => {
        const customer = customers.find(c => c.id === id);
        if (customer) {
          onSelect(customer);
        }
      }}
      onAdd={onAdd}
    />
  );
}
