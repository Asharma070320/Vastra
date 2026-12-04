import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CountsScreen from '../screens/inventory/CountsScreen';
import FindByCodeScreen from '../screens/inventory/FindByCodeScreen';
import InventoryScreen from '../screens/inventory/InventoryScreen';
import MovementScreen from '../screens/inventory/MovementScreen';
import NewCountScreen from '../screens/inventory/NewCountScreen';
import StockDetailScreen from '../screens/inventory/StockDetailScreen';
import type { InventoryStackParamList } from './types';

const Stack = createNativeStackNavigator<InventoryStackParamList>();

export default function InventoryStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StockList" component={InventoryScreen} />
      <Stack.Screen name="StockDetail" component={StockDetailScreen} />
      <Stack.Screen name="Movement" component={MovementScreen} />
      <Stack.Screen name="FindByCode" component={FindByCodeScreen} />
      <Stack.Screen name="Counts" component={CountsScreen} />
      <Stack.Screen name="NewCount" component={NewCountScreen} />
    </Stack.Navigator>
  );
}
