import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { MoreStackParamList } from '../../navigation/types';
import CustomerPicker from './CustomerPicker';

type Props = NativeStackScreenProps<MoreStackParamList, 'Customers'>;

export default function CustomersScreen({ navigation }: Props) {
  return (
    <CustomerPicker
      title="Customers"
      onBack={() => navigation.goBack()}
      onSelect={customer =>
        navigation.navigate('CustomerDetail', { customerId: customer.id })
      }
      onAdd={() => navigation.navigate('AddCustomer')}
    />
  );
}
