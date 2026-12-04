import React from 'react';
import {
  getFocusedRouteNameFromRoute,
  NavigatorScreenParams,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useLanguage } from '../i18n/store';
import Icon, { IconName } from '../components/Icon';
import HomeScreen from '../screens/home/HomeScreen';
import { colors } from '../theme';
import CatalogStack from './CatalogStack';
import InventoryStack from './InventoryStack';
import MoreStack from './MoreStack';
import OrdersStack from './OrdersStack';
import type {
  CatalogStackParamList,
  InventoryStackParamList,
  MoreStackParamList,
  OrdersStackParamList,
} from './types';

export type RootTabParamList = {
  Home: undefined;
  Catalog: NavigatorScreenParams<CatalogStackParamList> | undefined;
  Orders: NavigatorScreenParams<OrdersStackParamList> | undefined;
  Inventory: NavigatorScreenParams<InventoryStackParamList> | undefined;
  More: NavigatorScreenParams<MoreStackParamList> | undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

const ICONS: Record<keyof RootTabParamList, IconName> = {
  Home: 'home',
  Catalog: 'grid',
  Orders: 'orders',
  Inventory: 'box',
  More: 'menu',
};

const tabIcon =
  (routeName: keyof RootTabParamList) =>
  ({ color, size }: { color: string; size: number }) =>
    <Icon name={ICONS[routeName]} color={color} size={size} stroke={1.8} />;

const visibleTabBar = {
  backgroundColor: colors.card,
  borderTopColor: colors.border,
};

/** Full-screen pages (Add Design, New Order...) hide the tab bar. */
const onTopLevelPage = (
  route: Parameters<typeof getFocusedRouteNameFromRoute>[0],
  firstPage: string,
) => (getFocusedRouteNameFromRoute(route) ?? firstPage) === firstPage;

export default function RootTabs() {
  const { t } = useLanguage();
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: visibleTabBar,
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarIcon: tabIcon(route.name),
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: t('Home') }}
      />
      <Tab.Screen
        name="Catalog"
        component={CatalogStack}
        options={({ route }) => ({
          title: t('Catalogue'),
          tabBarStyle: onTopLevelPage(route, 'CatalogList')
            ? visibleTabBar
            : { display: 'none' as const },
        })}
      />
      <Tab.Screen
        name="Orders"
        component={OrdersStack}
        options={({ route }) => ({
          title: t('Orders'),
          tabBarStyle: onTopLevelPage(route, 'OrdersList')
            ? visibleTabBar
            : { display: 'none' as const },
        })}
      />
      <Tab.Screen
        name="Inventory"
        component={InventoryStack}
        options={({ route }) => ({
          title: t('Inventory'),
          tabBarStyle: onTopLevelPage(route, 'StockList')
            ? visibleTabBar
            : { display: 'none' as const },
        })}
      />
      <Tab.Screen
        name="More"
        component={MoreStack}
        options={({ route }) => ({
          title: t('More'),
          tabBarStyle: onTopLevelPage(route, 'MoreMenu')
            ? visibleTabBar
            : { display: 'none' as const },
        })}
      />
    </Tab.Navigator>
  );
}
