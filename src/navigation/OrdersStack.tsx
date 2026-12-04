import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AddCustomerScreen from '../screens/customers/AddCustomerScreen';
import PickCustomerScreen from '../screens/customers/PickCustomerScreen';
import DesignPickerScreen from '../screens/orders/DesignPickerScreen';
import NewOrderScreen from '../screens/orders/NewOrderScreen';
import OrderDetailScreen from '../screens/orders/OrderDetailScreen';
import OrdersListScreen from '../screens/orders/OrdersListScreen';
import NewQuotationScreen from '../screens/quotations/NewQuotationScreen';
import QuotationDetailScreen from '../screens/quotations/QuotationDetailScreen';
import QuotationsScreen from '../screens/quotations/QuotationsScreen';
import type { OrdersStackParamList } from './types';

const Stack = createNativeStackNavigator<OrdersStackParamList>();

export default function OrdersStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="OrdersList" component={OrdersListScreen} />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
      <Stack.Screen name="NewOrder" component={NewOrderScreen} />
      <Stack.Screen name="Quotations" component={QuotationsScreen} />
      <Stack.Screen name="QuotationDetail" component={QuotationDetailScreen} />
      <Stack.Screen name="NewQuotation" component={NewQuotationScreen} />
      <Stack.Screen name="PickCustomer" component={PickCustomerScreen} />
      <Stack.Screen name="PickDesigns" component={DesignPickerScreen} />
      <Stack.Screen name="AddCustomer" component={AddCustomerScreen} />
    </Stack.Navigator>
  );
}
