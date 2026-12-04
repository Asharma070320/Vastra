import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../auth/AuthContext';
import Icon, { IconName } from '../components/Icon';
import PlaceholderScreen from '../screens/PlaceholderScreen';
import { colors } from '../theme';
import CatalogStack from './CatalogStack';

export type RootTabParamList = {
  Home: undefined;
  Catalog: undefined;
  About: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

const HomeScreen = () => <PlaceholderScreen title="Home" />;
const AboutScreen = () => <PlaceholderScreen title="About" />;

function ProfileScreen() {
  const { logout } = useAuth();
  return (
    <PlaceholderScreen title="Profile">
      <Pressable onPress={logout} style={styles.logout}>
        <Text style={styles.logoutText}>Log out</Text>
      </Pressable>
    </PlaceholderScreen>
  );
}

const ICONS: Record<keyof RootTabParamList, IconName> = {
  Home: 'home',
  Catalog: 'grid',
  About: 'info',
  Profile: 'user',
};

const tabIcon =
  (routeName: keyof RootTabParamList) =>
  ({ color, size }: { color: string; size: number }) =>
    <Icon name={ICONS[routeName]} color={color} size={size} stroke={1.8} />;

export default function RootTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Catalog"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarIcon: tabIcon(route.name),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen
        name="Catalog"
        component={CatalogStack}
        options={({ route }) => {
          // Full-screen pages (Add Design etc.) hide the tab bar.
          const inner = getFocusedRouteNameFromRoute(route) ?? 'CatalogList';
          return {
            tabBarStyle:
              inner === 'CatalogList'
                ? {
                    backgroundColor: colors.card,
                    borderTopColor: colors.border,
                  }
                : { display: 'none' as const },
          };
        }}
      />
      <Tab.Screen name="About" component={AboutScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  logout: {
    marginTop: 32,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  logoutText: { color: colors.primary, fontWeight: '800' },
});
