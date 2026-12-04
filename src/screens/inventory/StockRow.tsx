import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import StatusBadge from '../../components/StatusBadge';
import { unavailableTotal } from '../../inventory/ledger';
import type { StockLevels } from '../../inventory/types';
import { BUCKET_LABEL } from '../../inventory/warehouses';
import { BUCKETS } from '../../inventory/types';
import { colors } from '../../theme';

type Props = {
  name: string;
  levels: StockLevels;
  low: boolean;
  onPress: () => void;
};

/** "Reserved 2 · Damaged 1": only the buckets that actually hold stock. */
const heldSummary = (levels: StockLevels) =>
  BUCKETS.filter(b => b !== 'available' && levels[b] !== 0)
    .map(b => `${BUCKET_LABEL[b]} ${levels[b]}`)
    .join(' · ');

export default function StockRow({ name, levels, low, onPress }: Props) {
  const held = unavailableTotal(levels) !== 0 ? heldSummary(levels) : '';
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        {held ? <Text style={styles.held}>{held}</Text> : null}
        {low ? <StatusBadge label="Low stock" tone="warning" /> : null}
      </View>
      <View style={styles.qty}>
        <Text style={styles.qtyValue}>{levels.available}</Text>
        <Text style={styles.qtyLabel}>available</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 12,
  },
  text: { flex: 1, gap: 4 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  held: { fontSize: 12, color: colors.muted },
  qty: { alignItems: 'flex-end' },
  qtyValue: { fontSize: 22, fontWeight: '800', color: colors.text },
  qtyLabel: { fontSize: 11, color: colors.muted },
});
