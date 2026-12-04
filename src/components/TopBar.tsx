import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useWorkspace } from '../hooks/useWorkspace';
import { colors } from '../theme';
import Icon from './Icon';

const comingSoon = (feature: string) =>
  Alert.alert('Coming soon', `${feature} is not available yet.`);

/** Shell header: business and branch, global search, notifications. */
export default function TopBar() {
  const insets = useSafeAreaInsets();
  const { name, branch } = useWorkspace();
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
        <Pressable hitSlop={10} onPress={() => comingSoon('Search')}>
          <Icon name="search" size={22} color={colors.onPrimary} />
        </Pressable>
        <Pressable hitSlop={10} onPress={() => comingSoon('Notifications')}>
          <Icon name="bell" size={22} color={colors.onPrimary} />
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
  workspace: { flex: 1 },
  name: { color: colors.onPrimary, fontSize: 18, fontWeight: '800' },
  branch: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 1,
  },
});
