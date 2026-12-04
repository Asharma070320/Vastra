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
import type { MoreStackParamList } from '../../navigation/types';
import { formatDateTime, formatDisplayDate } from '../../orders/dates';
import { lineAmount } from '../../orders/totals';
import {
  ACTION_LABEL,
  availableActions,
  isReceivable,
  purchaseTotals,
  STATUS_LABEL,
} from '../../purchase/purchase';
import { usePurchases } from '../../purchase/store';
import type { PurchaseAction } from '../../purchase/types';
import { colors } from '../../theme';
import { formatCompactRupees, formatRupees } from '../../utils/format';
import TotalsRows from '../invoices/TotalsRows';
import { PURCHASE_TONE } from './purchaseTone';

type Props = NativeStackScreenProps<MoreStackParamList, 'PurchaseDetail'>;

const NEEDS_CONFIRMATION: PurchaseAction[] = ['reject', 'cancel'];

export default function PurchaseDetailScreen({ navigation, route }: Props) {
  const { purchases, runAction } = usePurchases();
  const { can } = useWorkspace();
  const order = purchases.find(o => o.id === route.params.purchaseId);

  if (!order) {
    return (
      <View style={styles.screen}>
        <AppBar title="Purchase" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const totals = purchaseTotals(order);
  const actions = availableActions(order.status, can);
  const canReceive = isReceivable(order) && can('purchase.receive');
  const expected = formatDisplayDate(order.expectedDate);

  const perform = (action: PurchaseAction) => {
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
            tone={PURCHASE_TONE[order.status]}
          />
          <Text style={styles.supplier}>{order.supplierName}</Text>
          {expected ? (
            <Text style={styles.meta}>Expected by {expected}</Text>
          ) : null}
          {order.notes ? <Text style={styles.notes}>{order.notes}</Text> : null}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.heading}>Items</Text>
          {order.lines.map((line, index) => (
            <View key={`${line.name}-${index}`} style={styles.line}>
              <View style={styles.lineText}>
                <Text style={styles.lineName}>{line.name}</Text>
                <Text style={styles.meta}>
                  {line.qty} × {formatRupees(line.rate)} · received{' '}
                  {line.received}
                </Text>
              </View>
              <Text style={styles.lineAmount}>
                {formatCompactRupees(lineAmount(line))}
              </Text>
            </View>
          ))}
          <View style={styles.divider} />
          <TotalsRows totals={totals} gstPercent={order.gstPercent} />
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

      {actions.length > 0 || canReceive ? (
        <View style={styles.actions}>
          {actions.map(action => (
            <Pressable
              key={action}
              style={[
                styles.action,
                action === 'approve' ? styles.primary : styles.outline,
              ]}
              onPress={() => perform(action)}
            >
              <Text
                style={
                  action === 'approve' ? styles.primaryText : styles.outlineText
                }
              >
                {ACTION_LABEL[action].toUpperCase()}
              </Text>
            </Pressable>
          ))}
          {canReceive ? (
            <Pressable
              style={[styles.action, styles.primary]}
              onPress={() =>
                navigation.navigate('ReceiveGoods', { purchaseId: order.id })
              }
            >
              <Text style={styles.primaryText}>RECEIVE GOODS</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 12, padding: 16, marginTop: 0 },
  supplier: {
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
  primary: { backgroundColor: colors.primary },
  outline: { borderWidth: 1.5, borderColor: colors.error },
  primaryText: { color: colors.onPrimary, fontWeight: '800', fontSize: 13 },
  outlineText: { color: colors.error, fontWeight: '800', fontSize: 13 },
});
