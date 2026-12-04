import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import { Card } from '../../components/FormBits';
import StatusBadge from '../../components/StatusBadge';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { OrdersStackParamList } from '../../navigation/types';
import { formatDateTime, formatDisplayDate } from '../../orders/dates';
import { useOrders } from '../../orders/store';
import { lineAmount, orderTotals } from '../../orders/totals';
import type { OrderAction } from '../../orders/types';
import {
  ACTION_LABEL,
  availableActions,
  STATUS_LABEL,
} from '../../orders/workflow';
import { colors } from '../../theme';
import { formatCompactRupees, formatRupees } from '../../utils/format';
import { STATUS_TONE } from './statusTone';

type Props = NativeStackScreenProps<OrdersStackParamList, 'OrderDetail'>;

const NEEDS_CONFIRMATION: OrderAction[] = ['reject', 'cancel'];

function TotalRow({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <View style={styles.totalRow}>
      <Text style={[styles.totalLabel, bold && styles.bold]}>{label}</Text>
      <Text style={[styles.totalValue, bold && styles.bold]}>{value}</Text>
    </View>
  );
}

export default function OrderDetailScreen({ navigation, route }: Props) {
  const { orders, runAction } = useOrders();
  const { can } = useWorkspace();
  const order = orders.find(o => o.id === route.params.orderId);

  if (!order) {
    return (
      <View style={styles.screen}>
        <AppBar title="Order" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const totals = orderTotals(
    order.lines,
    order.discountPercent,
    order.gstPercent,
  );
  const actions = availableActions(order.status, can);
  const delivery = formatDisplayDate(order.deliveryDate);

  const perform = (action: OrderAction) => {
    const run = () =>
      runAction(order.id, action).catch(() =>
        Alert.alert(
          'Could not update',
          'Something went wrong. Please try again.',
        ),
      );
    if (!NEEDS_CONFIRMATION.includes(action)) {
      run();
      return;
    }
    Alert.alert(
      `${ACTION_LABEL[action]}?`,
      `${order.number} will be marked ${
        action === 'reject' ? 'rejected' : 'cancelled'
      }. This cannot be undone.`,
      [
        { text: 'Keep order', style: 'cancel' },
        { text: ACTION_LABEL[action], style: 'destructive', onPress: run },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <AppBar title={order.number} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <StatusBadge
            label={STATUS_LABEL[order.status]}
            tone={STATUS_TONE[order.status]}
          />
          <Text style={styles.customer}>{order.customerName}</Text>
          {delivery ? (
            <Text style={styles.meta}>Delivery by {delivery}</Text>
          ) : null}
          {order.notes ? <Text style={styles.notes}>{order.notes}</Text> : null}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.heading}>Designs</Text>
          {order.lines.map(line => (
            <View key={line.designId} style={styles.line}>
              <View style={styles.lineText}>
                <Text style={styles.lineName}>{line.name}</Text>
                <Text style={styles.meta}>
                  {line.qty} × {formatRupees(line.rate)}
                </Text>
              </View>
              <Text style={styles.lineAmount}>
                {formatCompactRupees(lineAmount(line))}
              </Text>
            </View>
          ))}
          <View style={styles.divider} />
          <TotalRow
            label="Subtotal"
            value={formatCompactRupees(totals.subtotal)}
          />
          {totals.discount > 0 ? (
            <TotalRow
              label={`Discount (${order.discountPercent}%)`}
              value={`-${formatCompactRupees(totals.discount)}`}
            />
          ) : null}
          <TotalRow
            label={`GST (${order.gstPercent}%)`}
            value={formatCompactRupees(totals.tax)}
          />
          <TotalRow
            label="Total"
            value={formatCompactRupees(totals.total)}
            bold
          />
        </Card>

        <Card style={styles.card}>
          <Text style={styles.heading}>Status history</Text>
          {order.timeline.map((entry, index) => (
            <View key={`${entry.status}-${entry.at}`} style={styles.step}>
              <View style={styles.dotColumn}>
                <View style={styles.dot} />
                {index < order.timeline.length - 1 ? (
                  <View style={styles.stem} />
                ) : null}
              </View>
              <View style={styles.stepText}>
                <Text style={styles.lineName}>
                  {STATUS_LABEL[entry.status]}
                </Text>
                <Text style={styles.meta}>{formatDateTime(entry.at)}</Text>
              </View>
            </View>
          ))}
        </Card>
      </ScrollView>

      {actions.length > 0 ? (
        <View style={styles.actions}>
          {actions.map(action => (
            <Pressable
              key={action}
              style={[
                styles.action,
                action === 'approve'
                  ? styles.actionPrimary
                  : styles.actionOutline,
              ]}
              onPress={() => perform(action)}
            >
              <Text
                style={
                  action === 'approve'
                    ? styles.actionPrimaryText
                    : styles.actionOutlineText
                }
              >
                {ACTION_LABEL[action].toUpperCase()}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 12, padding: 16, marginTop: 0 },
  customer: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  meta: { marginTop: 2, fontSize: 13, color: colors.muted },
  notes: { marginTop: 8, fontSize: 14, color: colors.text },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4,
  },
  line: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  lineText: { flex: 1 },
  lineName: { fontSize: 15, fontWeight: '700', color: colors.text },
  lineAmount: { fontSize: 15, fontWeight: '800', color: colors.text },
  divider: { height: 1, backgroundColor: colors.border, marginTop: 14 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  totalLabel: { fontSize: 14, color: colors.muted },
  totalValue: { fontSize: 14, color: colors.text },
  bold: { fontWeight: '800', color: colors.text, fontSize: 16 },
  step: { flexDirection: 'row', marginTop: 12 },
  dotColumn: { width: 20, alignItems: 'center' },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
    marginTop: 4,
  },
  stem: { flex: 1, width: 2, backgroundColor: colors.border, marginTop: 2 },
  stepText: { flex: 1, paddingBottom: 6 },
  actions: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  action: {
    flex: 1,
    height: 46,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionPrimary: { backgroundColor: colors.primary },
  actionOutline: { borderWidth: 1.5, borderColor: colors.error },
  actionPrimaryText: {
    color: colors.onPrimary,
    fontWeight: '800',
    fontSize: 13,
  },
  actionOutlineText: { color: colors.error, fontWeight: '800', fontSize: 13 },
});
