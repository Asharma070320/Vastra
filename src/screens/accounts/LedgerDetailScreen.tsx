import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  customerLedger,
  karigarLedger,
  supplierLedger,
} from '../../accounts/accounts';
import { useAccounts } from '../../accounts/store';
import { useAccountBooks } from '../../accounts/useAccountBooks';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card } from '../../components/FormBits';
import { useWorkspace } from '../../hooks/useWorkspace';
import { useInvoices } from '../../invoices/store';
import type { MoreStackParamList } from '../../navigation/types';
import { formatDateTime } from '../../orders/dates';
import { useReturns } from '../../returns/store';
import { useProduction } from '../../production/store';
import { usePurchases } from '../../purchase/store';
import { colors } from '../../theme';
import { formatMoney } from '../../utils/format';
import { PARTY_COPY } from './partyCopy';

type Props = NativeStackScreenProps<MoreStackParamList, 'LedgerDetail'>;

/** One customer's or karigar's statement, with a running balance. */
export default function LedgerDetailScreen({ navigation, route }: Props) {
  const { party, partyId } = route.params;
  const copy = PARTY_COPY[party];
  const books = useAccountBooks();
  const { invoices, payments } = useInvoices();
  const { jobs } = useProduction();
  const { returns } = useReturns();
  const { purchases } = usePurchases();
  const { karigarPayments, supplierPayments } = useAccounts();
  const { can } = useWorkspace();

  const rows = {
    customer: books.customers,
    karigar: books.karigars,
    supplier: books.suppliers,
  }[party];
  const summary = rows.find(row => row.id === partyId);
  const lines = useMemo(
    () =>
      party === 'customer'
        ? customerLedger(partyId, invoices, payments, returns)
        : party === 'karigar'
        ? karigarLedger(partyId, jobs, karigarPayments)
        : supplierLedger(partyId, purchases, supplierPayments, returns),
    [
      party,
      partyId,
      invoices,
      payments,
      jobs,
      karigarPayments,
      purchases,
      supplierPayments,
      returns,
    ],
  );

  if (!summary) {
    return (
      <View style={styles.screen}>
        <AppBar title={copy.title} onBack={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <AppBar title={summary.name} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Text style={styles.caption}>
            {summary.balance < 0 ? copy.advance : copy.due}
          </Text>
          <Text style={styles.balance}>
            {formatMoney(Math.abs(summary.balance))}
          </Text>
          <Text style={styles.meta}>
            {copy.increase} {formatMoney(summary.increase)} · {copy.decrease}{' '}
            {formatMoney(summary.decrease)}
          </Text>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.heading}>Statement</Text>
          {lines.length === 0 ? (
            <Text style={styles.meta}>Nothing yet</Text>
          ) : (
            [...lines].reverse().map(line => (
              <View key={line.id} style={styles.line}>
                <View style={styles.lineText}>
                  <Text style={styles.name}>{line.label}</Text>
                  <Text style={styles.meta} numberOfLines={1}>
                    {[formatDateTime(line.at), line.note]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                </View>
                <View style={styles.figures}>
                  <Text
                    style={[styles.name, line.decrease > 0 && styles.settled]}
                  >
                    {line.decrease > 0 ? '-' : '+'}
                    {formatMoney(line.decrease || line.increase)}
                  </Text>
                  <Text style={styles.meta}>
                    Bal {formatMoney(line.balance)}
                  </Text>
                </View>
              </View>
            ))
          )}
        </Card>
      </ScrollView>

      {party !== 'customer' && can('accounts.manage') ? (
        <BottomButton
          label={party === 'karigar' ? 'PAY KARIGAR' : 'PAY SUPPLIER'}
          onPress={() =>
            party === 'karigar'
              ? navigation.navigate('PayKarigar', { karigarId: partyId })
              : navigation.navigate('PaySupplier', { supplierId: partyId })
          }
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16 },
  caption: { fontSize: 12, color: colors.muted },
  balance: {
    marginTop: 4,
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
  },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
  lineText: { flex: 1 },
  figures: { alignItems: 'flex-end' },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  settled: { color: colors.primary },
  meta: { marginTop: 3, fontSize: 12, color: colors.muted },
});
