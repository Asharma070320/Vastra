import React from 'react';
import {
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import AppBarAction from '../../components/AppBarAction';
import { Card } from '../../components/FormBits';
import StatusBadge from '../../components/StatusBadge';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { OrdersStackParamList } from '../../navigation/types';
import {
  formatDateTime,
  formatDisplayDate,
  toIsoDate,
} from '../../orders/dates';
import { lineAmount, orderTotals } from '../../orders/totals';
import {
  ACTION_LABEL,
  availableActions,
  canConvert,
  canEdit,
  isExpired,
  quotationTotal,
  quotationText,
  STATUS_LABEL,
} from '../../quotations/quotations';
import { useQuotations } from '../../quotations/store';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';
import { quotationTone } from './tone';

type Props = NativeStackScreenProps<OrdersStackParamList, 'QuotationDetail'>;

export default function QuotationDetailScreen({ navigation, route }: Props) {
  const { quotations, runAction, convert } = useQuotations();
  const { can } = useWorkspace();
  const q = quotations.find(x => x.id === route.params.quotationId);
  if (!q) {
    return (
      <View style={styles.screen}>
        <AppBar title="Quotation" onBack={() => navigation.goBack()} />
      </View>
    );
  }
  const today = toIsoDate(new Date());
  const expired = isExpired(q, today);
  const totals = orderTotals(q.lines, q.discountPercent, q.gstPercent);
  const manage = can('quotations.create');

  return (
    <View style={styles.screen}>
      <AppBar
        title={q.number}
        onBack={() => navigation.goBack()}
        right={
          manage && canEdit(q) ? (
            <AppBarAction
              label="EDIT"
              onPress={() =>
                navigation.navigate('NewQuotation', { quotationId: q.id })
              }
            />
          ) : undefined
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <StatusBadge
            label={expired ? 'Expired' : STATUS_LABEL[q.status]}
            tone={expired ? 'danger' : quotationTone(q.status)}
          />
          <Text style={styles.customer}>{q.customerName}</Text>
          {(q.revision ?? 1) > 1 ? (
            <Text style={styles.meta}>Revision {q.revision}</Text>
          ) : null}
          <Text style={styles.meta}>
            Valid until {formatDisplayDate(q.validUntil)}
          </Text>
          {q.notes ? <Text style={styles.meta}>{q.notes}</Text> : null}
        </Card>
        <Card style={styles.card}>
          <Text style={styles.heading}>Items</Text>
          {q.lines.map(line => (
            <View key={line.designId} style={styles.line}>
              <View style={styles.lineText}>
                <Text style={styles.name}>{line.name}</Text>
                <Text style={styles.meta}>
                  {line.qty} × {formatCompactRupees(line.rate)}
                </Text>
              </View>
              <Text style={styles.name}>
                {formatCompactRupees(lineAmount(line))}
              </Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.meta}>Total (incl. GST {q.gstPercent}%)</Text>
            <Text style={styles.total}>
              {formatCompactRupees(totals.total)}
            </Text>
          </View>
        </Card>
        {q.revisions && q.revisions.length > 0 ? (
          <Card style={styles.card}>
            <Text style={styles.heading}>Earlier versions</Text>
            {[...q.revisions].reverse().map(r => (
              <View key={r.revision} style={styles.line}>
                <View style={styles.lineText}>
                  <Text style={styles.name}>Revision {r.revision}</Text>
                  <Text style={styles.meta}>
                    {r.lines.length} design{r.lines.length === 1 ? '' : 's'} ·
                    replaced {formatDateTime(r.replacedAt)}
                  </Text>
                </View>
                <Text style={styles.name}>
                  {formatCompactRupees(quotationTotal(r))}
                </Text>
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>
      <View style={styles.actions}>
        <Pressable
          style={styles.secondary}
          onPress={() => Share.share({ message: quotationText(q) })}
        >
          <Text style={styles.secondaryText}>SHARE</Text>
        </Pressable>
        {manage
          ? availableActions(q.status).map(action => (
              <Pressable
                key={action}
                style={styles.secondary}
                onPress={() => runAction(q.id, action)}
              >
                <Text style={styles.secondaryText}>{ACTION_LABEL[action]}</Text>
              </Pressable>
            ))
          : null}
        {manage && canConvert(q, today) ? (
          <Pressable style={styles.primary} onPress={() => convert(q.id)}>
            <Text style={styles.primaryText}>MAKE ORDER</Text>
          </Pressable>
        ) : null}
        {q.orderId ? (
          <Pressable
            style={styles.primary}
            onPress={() =>
              navigation.navigate('OrderDetail', {
                orderId: q.orderId as string,
              })
            }
          >
            <Text style={styles.primaryText}>VIEW ORDER</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12, paddingBottom: 24 },
  card: { borderRadius: 12, padding: 16 },
  customer: {
    marginTop: 10,
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  lineText: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { marginTop: 3, fontSize: 12, color: colors.muted },
  totalRow: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  total: { fontSize: 20, fontWeight: '800', color: colors.text },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  primary: {
    flexGrow: 1,
    height: 46,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  primaryText: { color: colors.onPrimary, fontWeight: '800' },
  secondary: {
    flexGrow: 1,
    height: 46,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  secondaryText: { color: colors.primary, fontWeight: '800' },
});
