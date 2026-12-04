import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { DashboardAlert, RecentRecord } from '../../dashboard/types';
import Icon from '../../components/Icon';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';

export function AlertList({
  alerts,
  onPress,
}: {
  alerts: DashboardAlert[];
  onPress: (alert: DashboardAlert) => void;
}) {
  if (alerts.length === 0) {
    return null;
  }
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Needs attention</Text>
      {alerts.map(alert => (
        <Pressable
          key={alert.id}
          style={styles.row}
          onPress={() => onPress(alert)}
        >
          <View
            style={[
              styles.dot,
              alert.severity === 'high' ? styles.dotHigh : styles.dotMedium,
            ]}
          />
          <Text style={styles.message}>{alert.message}</Text>
          <Icon name="chevron-right" size={18} color={colors.muted} />
        </Pressable>
      ))}
    </View>
  );
}

export function RecentList({
  records,
  onPress,
}: {
  records: RecentRecord[];
  onPress: (record: RecentRecord) => void;
}) {
  if (records.length === 0) {
    return null;
  }
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Recent</Text>
      {records.map(record => (
        <Pressable
          key={record.id}
          style={styles.row}
          onPress={() => onPress(record)}
        >
          <View style={styles.recentText}>
            <Text style={styles.message}>{record.title}</Text>
            <Text style={styles.subtitle}>{record.subtitle}</Text>
          </View>
          {record.amount !== undefined ? (
            <Text style={styles.amount}>
              {formatCompactRupees(record.amount)}
            </Text>
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 20, paddingHorizontal: 16 },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
    gap: 10,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotHigh: { backgroundColor: colors.badge },
  dotMedium: { backgroundColor: colors.accent },
  message: { flex: 1, fontSize: 14, color: colors.text, fontWeight: '600' },
  recentText: { flex: 1 },
  subtitle: { fontSize: 12, color: colors.muted, marginTop: 2 },
  amount: { fontSize: 14, fontWeight: '800', color: colors.text },
});
