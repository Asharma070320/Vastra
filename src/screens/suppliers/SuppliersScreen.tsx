import React, { useMemo } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PersonList from '../../components/PersonList';
import type { MoreStackParamList } from '../../navigation/types';
import { useSuppliers } from '../../suppliers/store';

type Props = NativeStackScreenProps<MoreStackParamList, 'Suppliers'>;

export default function SuppliersScreen({ navigation }: Props) {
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
      title="Suppliers"
      onBack={() => navigation.goBack()}
      items={items}
      ready={ready}
      noun="supplier"
      searchPlaceholder="Search by name, city or phone"
      onSelect={id => navigation.navigate('SupplierDetail', { supplierId: id })}
      onAdd={() => navigation.navigate('AddSupplier')}
    />
  );
}
