import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AddCustomerScreen from '../screens/customers/AddCustomerScreen';
import PickCustomerScreen from '../screens/customers/PickCustomerScreen';
import DesignPickerScreen from '../screens/orders/DesignPickerScreen';
import NewOrderScreen from '../screens/orders/NewOrderScreen';
import OrderDetailScreen from '../screens/orders/OrderDetailScreen';
import OrdersListScreen from '../screens/orders/OrdersListScreen';
import type { OrdersStackParamList } from './types';

const Stack = createNativeStackNavigator<OrdersStackParamList>();

export default function OrdersStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="OrdersList" component={OrdersListScreen} />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
      <Stack.Screen name="NewOrder" component={NewOrderScreen} />
      <Stack.Screen name="PickCustomer" component={PickCustomerScreen} />
      <Stack.Screen name="PickDesigns" component={DesignPickerScreen} />
      <Stack.Screen name="AddCustomer" component={AddCustomerScreen} />
    </Stack.Navigator>
  );
}
