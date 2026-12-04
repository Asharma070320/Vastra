import React, { useMemo } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PersonList from '../../components/PersonList';
import type { MoreStackParamList } from '../../navigation/types';
import { useSuppliers } from '../../suppliers/store';

type Props = NativeStackScreenProps<MoreStackParamList, 'PickPurchaseSupplier'>;

/** Choose the supplier for a new purchase order and hand them back to it. */
export default function PickPurchaseSupplierScreen({ navigation }: Props) {
  const { suppliers, ready } = useSuppliers();
  const items = useMemo(
    () =>
      suppliers.map(s => ({
        id: s.id,
        name: s.name,
        sub: [s.city, s.phone].filter(Boolean).join(' · '),
      })),
    [suppliers],
  );
  return (
    <PersonList
      title="Select supplier"
      onBack={() => navigation.goBack()}
      items={items}
      ready={ready}
      noun="supplier"
      searchPlaceholder="Search by name, city or phone"
      onSelect={id => navigation.popTo('NewPurchase', { supplierId: id })}
      onAdd={() => navigation.navigate('AddSupplier')}
    />
  );
}
