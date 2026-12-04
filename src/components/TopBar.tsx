import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useWorkspace } from '../hooks/useWorkspace';
import type { RootTabParamList } from '../navigation/RootTabs';
import { useNotifications } from '../notifications/store';
import { colors } from '../theme';
import Icon from './Icon';

/** Shell header: business and branch, global search, notifications. */
export default function TopBar() {
  const insets = useSafeAreaInsets();
  const { name, branch } = useWorkspace();
  const navigation = useNavigation<NavigationProp<RootTabParamList>>();
  const { unread } = useNotifications();
  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <View style={styles.workspace}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.branch} numberOfLines={1}>
            {branch}
          </Text>
        </View>
        <Pressable
          hitSlop={10}
          onPress={() =>
            navigation.navigate('More', { screen: 'Search', initial: false })
          }
          accessibilityRole="button"
          accessibilityLabel="Search"
        >
          <Icon name="search" size={22} color={colors.onPrimary} />
        </Pressable>
        <Pressable
          hitSlop={10}
          onPress={() =>
            navigation.navigate('More', {
              screen: 'Notifications',
              initial: false,
            })
          }
          accessibilityRole="button"
          accessibilityLabel={
            unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'
          }
        >
          <Icon name="bell" size={22} color={colors.onPrimary} />
          {unread > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unread > 9 ? '9+' : unread}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.header },
  row: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 20,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    backgroundColor: colors.badge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.onPrimary, fontSize: 10, fontWeight: '800' },
  workspace: { flex: 1 },
  name: { color: colors.onPrimary, fontSize: 18, fontWeight: '800' },
  branch: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 1,
  },
});
