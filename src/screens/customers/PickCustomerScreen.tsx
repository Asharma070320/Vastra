import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OrdersStackParamList } from '../../navigation/types';
import CustomerPicker from './CustomerPicker';

type Props = NativeStackScreenProps<OrdersStackParamList, 'PickCustomer'>;

/** Choose the customer for a new order and hand them back to it. */
export default function PickCustomerScreen({ navigation, route }: Props) {
  const target =
    route.params?.for === 'quotation' ? 'NewQuotation' : 'NewOrder';
  return (
    <CustomerPicker
      title="Select customer"
      onBack={() => navigation.goBack()}
      onSelect={customer =>
        navigation.popTo(target, { customerId: customer.id })
      }
      onAdd={() => navigation.navigate('AddCustomer')}
    />
  );
}
