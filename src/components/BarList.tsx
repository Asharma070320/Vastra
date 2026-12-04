import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export type BarItem = { label: string; value: number };

type Props = {
  bars: readonly BarItem[];
  /** How a value is written next to its bar. */
  format: (value: number) => string;
};

/** Horizontal bars scaled to the largest value; reads well on a phone. */
export default function BarList({ bars, format }: Props) {
  const max = Math.max(...bars.map(bar => bar.value), 0);
  return (
    <View style={styles.list}>
      {bars.map(bar => (
        <View key={bar.label} style={styles.item}>
          <View style={styles.head}>
            <Text style={styles.label} numberOfLines={1}>
              {bar.label}
            </Text>
            <Text style={styles.value}>{format(bar.value)}</Text>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${max > 0 ? (bar.value / max) * 100 : 0}%` },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  item: { gap: 5 },
  head: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  label: { flex: 1, fontSize: 14, color: colors.text },
  value: { fontSize: 14, fontWeight: '700', color: colors.text },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
});
