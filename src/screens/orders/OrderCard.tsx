import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import StatusBadge from '../../components/StatusBadge';
import { formatDisplayDate } from '../../orders/dates';
import { orderTotals } from '../../orders/totals';
import type { Order } from '../../orders/types';
import { STATUS_LABEL } from '../../orders/workflow';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';
import { STATUS_TONE } from './statusTone';

type Props = { order: Order; onPress: () => void };

export default function OrderCard({ order, onPress }: Props) {
  const { total } = orderTotals(
    order.lines,
    order.discountPercent,
    order.gstPercent,
  );
  const delivery = formatDisplayDate(order.deliveryDate);
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.top}>
        <Text style={styles.number}>{order.number}</Text>
        <Text style={styles.total}>{formatCompactRupees(total)}</Text>
      </View>
      <Text style={styles.customer} numberOfLines={1}>
        {order.customerName}
      </Text>
      <View style={styles.bottom}>
        <StatusBadge
          label={STATUS_LABEL[order.status]}
          tone={STATUS_TONE[order.status]}
        />
        <Text style={styles.meta}>
          {order.lines.length} {order.lines.length === 1 ? 'design' : 'designs'}
          {delivery ? ` · Due ${delivery}` : ''}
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
  total: { fontSize: 16, fontWeight: '800', color: colors.text },
  customer: { marginTop: 4, fontSize: 14, color: colors.muted },
  bottom: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  meta: { fontSize: 12, color: colors.muted },
});
