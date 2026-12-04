import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import EditDesignScreen from '../screens/catalog/EditDesignScreen';
import AddDesignScreen from '../screens/catalog/AddDesignScreen';
import CatalogListScreen from '../screens/catalog/CatalogListScreen';
import CategoriesScreen from '../screens/catalog/CategoriesScreen';
import DesignDetailScreen from '../screens/catalog/DesignDetailScreen';
import TextPageScreen from '../screens/catalog/TextPageScreen';
import type { CatalogStackParamList } from './types';

const Stack = createNativeStackNavigator<CatalogStackParamList>();

export default function CatalogStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CatalogList" component={CatalogListScreen} />
      <Stack.Screen name="AddDesign" component={AddDesignScreen} />
      <Stack.Screen name="EditDesign" component={EditDesignScreen} />
      <Stack.Screen name="DesignDetail" component={DesignDetailScreen} />
      <Stack.Screen name="Categories" component={CategoriesScreen} />
      <Stack.Screen name="TextPage" component={TextPageScreen} />
    </Stack.Navigator>
  );
}
