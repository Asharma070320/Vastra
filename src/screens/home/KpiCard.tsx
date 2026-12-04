import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { KPI_META } from '../../dashboard/kpis';
import type { Kpi } from '../../dashboard/types';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';

type Props = { kpi: Kpi; onPress: () => void };

export default function KpiCard({ kpi, onPress }: Props) {
  const meta = KPI_META[kpi.key];
  const value =
    meta.format === 'money' ? formatCompactRupees(kpi.value) : kpi.value;
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Text style={styles.label}>{meta.label}</Text>
      <Text style={styles.value}>{value}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: { fontSize: 13, color: colors.muted, fontWeight: '600' },
  value: { marginTop: 6, fontSize: 24, fontWeight: '800', color: colors.text },
});
