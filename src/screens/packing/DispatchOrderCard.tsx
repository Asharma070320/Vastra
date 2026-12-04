import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import StatusBadge from '../../components/StatusBadge';
import type { Order } from '../../orders/types';
import { dispatchTotals, STAGE_LABEL } from '../../packing/dispatch';
import type { DispatchStage } from '../../packing/dispatch';
import type { Package } from '../../packing/types';
import { colors } from '../../theme';
import { STAGE_TONE } from './dispatchTone';

type Props = {
  order: Order;
  stage: DispatchStage;
  packages: readonly Package[];
  onPress: () => void;
};

export default function DispatchOrderCard({
  order,
  stage,
  packages,
  onPress,
}: Props) {
  const totals = dispatchTotals(order, packages);
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.top}>
        <Text style={styles.number}>{order.number}</Text>
        <Text style={styles.sent}>
          {totals.dispatched}/{totals.ordered} sent
        </Text>
      </View>
      <Text style={styles.sub} numberOfLines={1}>
        {order.customerName}
      </Text>
      <View style={styles.bottom}>
        <StatusBadge label={STAGE_LABEL[stage]} tone={STAGE_TONE[stage]} />
        {order.deliveryDate ? (
          <Text style={styles.meta}>Due {order.deliveryDate}</Text>
        ) : null}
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
  sent: { fontSize: 14, fontWeight: '800', color: colors.text },
  sub: { marginTop: 4, fontSize: 14, color: colors.muted },
  bottom: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  meta: { fontSize: 12, color: colors.muted },
});
