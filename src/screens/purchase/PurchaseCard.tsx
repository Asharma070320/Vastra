import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import StatusBadge from '../../components/StatusBadge';
import { formatDisplayDate } from '../../orders/dates';
import { purchaseTotals, STATUS_LABEL } from '../../purchase/purchase';
import type { PurchaseOrder } from '../../purchase/types';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';
import { PURCHASE_TONE } from './purchaseTone';

type Props = { order: PurchaseOrder; onPress: () => void };

export default function PurchaseCard({ order, onPress }: Props) {
  const expected = formatDisplayDate(order.expectedDate);
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.top}>
        <Text style={styles.number}>{order.number}</Text>
        <Text style={styles.number}>
          {formatCompactRupees(purchaseTotals(order).total)}
        </Text>
      </View>
      <Text style={styles.supplier} numberOfLines={1}>
        {order.supplierName}
      </Text>
      <View style={styles.bottom}>
        <StatusBadge
          label={STATUS_LABEL[order.status]}
          tone={PURCHASE_TONE[order.status]}
        />
        <Text style={styles.meta}>
          {order.lines.length} {order.lines.length === 1 ? 'item' : 'items'}
          {expected ? ` · Due ${expected}` : ''}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  number: { fontSize: 16, fontWeight: '800', color: colors.text },
  supplier: { marginTop: 4, fontSize: 14, color: colors.muted },
  bottom: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  meta: { fontSize: 12, color: colors.muted },
});
