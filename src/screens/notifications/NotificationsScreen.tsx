import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import Chip from '../../components/Chip';
import { NavRow } from '../../components/FormBits';
import ScreenSheet from '../../components/ScreenSheet';
import type { RootTabParamList } from '../../navigation/RootTabs';
import type { MoreStackParamList } from '../../navigation/types';
import { timeAgo } from '../../notifications/notifications';
import { useNotifications } from '../../notifications/store';
import type { AppNotification, Priority } from '../../notifications/types';
import { colors } from '../../theme';
import { openTarget } from './openTarget';

type Props = NativeStackScreenProps<MoreStackParamList, 'Notifications'>;
type Filter = 'all' | 'unread';

const PRIORITY_COLOR: Record<Priority, string> = {
  high: colors.error,
  medium: colors.warning,
  low: colors.muted,
};

const PRIORITY_LABEL: Record<Priority, string> = {
  high: 'Urgent',
  medium: 'Needs attention',
  low: 'For your information',
};

export default function NotificationsScreen({ navigation }: Props) {
  const tabs = useNavigation<NavigationProp<RootTabParamList>>();
  const { items, ready, unread, isRead, markRead, markAllRead } =
    useNotifications();
  const [filter, setFilter] = useState<Filter>('all');
  const shown = useMemo(
    () => (filter === 'unread' ? items.filter(i => !isRead(i.id)) : items),
    [filter, items, isRead],
  );
  const now = Date.now();

  const open = (item: AppNotification) => {
    markRead(item.id);
    openTarget(tabs, item.target);
  };

  return (
    <ScreenSheet
      header={
        <AppBar
          title="Notifications"
          onBack={() => navigation.goBack()}
          right={
            unread > 0 ? (
              <Pressable hitSlop={10} onPress={markAllRead}>
                <Text style={styles.markAll}>MARK ALL READ</Text>
              </Pressable>
            ) : null
          }
        />
      }
    >
      <FlatList
        data={shown}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            <View style={styles.chips}>
              <Chip
                label="All"
                on={filter === 'all'}
                onPress={() => setFilter('all')}
              />
              <Chip
                label={unread > 0 ? `Unread (${unread})` : 'Unread'}
                on={filter === 'unread'}
                onPress={() => setFilter('unread')}
              />
            </View>
            <View style={styles.prefs}>
              <NavRow
                title="PREFERENCES"
                subtitle="Choose what you are told about"
                onPress={() => navigation.navigate('NotificationPrefs')}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            {!ready
              ? ''
              : filter === 'unread'
              ? 'Nothing unread'
              : 'You are all caught up'}
          </Text>
        }
        renderItem={({ item }) => {
          const read = isRead(item.id);
          return (
            <Pressable
              style={[styles.card, read && styles.cardRead]}
              onPress={() => open(item)}
              accessibilityRole="button"
              accessibilityLabel={`${read ? '' : 'Unread. '}${item.title}`}
            >
              <View
                style={[
                  styles.bar,
                  { backgroundColor: PRIORITY_COLOR[item.priority] },
                ]}
              />
              <View style={styles.text}>
                <View style={styles.titleRow}>
                  <Text
                    style={[styles.title, read && styles.titleRead]}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>
                  {read ? null : <View style={styles.dot} />}
                </View>
                <Text style={styles.body}>{item.body}</Text>
                <Text style={styles.meta}>
                  {PRIORITY_LABEL[item.priority]} · {timeAgo(item.at, now)}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  markAll: { color: colors.onPrimary, fontSize: 12, fontWeight: '800' },
  list: { padding: 16, gap: 10, paddingBottom: 32 },
  chips: { flexDirection: 'row', gap: 8 },
  prefs: { marginHorizontal: -16, marginBottom: 6 },
  empty: {
    marginTop: 48,
    textAlign: 'center',
    fontSize: 15,
    color: colors.muted,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardRead: { opacity: 0.65 },
  bar: { width: 5 },
  text: { flex: 1, padding: 14 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 15, fontWeight: '800', color: colors.text },
  titleRead: { fontWeight: '600' },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  body: { marginTop: 4, fontSize: 14, color: colors.text },
  meta: { marginTop: 6, fontSize: 12, color: colors.muted },
});
