import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import Chip from '../../components/Chip';
import Fab from '../../components/Fab';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import { useSearch } from '../../hooks/useSearch';
import { useWorkspace } from '../../hooks/useWorkspace';
import {
  INVOICE_GROUPS,
  inGroup,
  paymentStatus,
  receivables,
} from '../../invoices/invoices';
import type { InvoiceGroup } from '../../invoices/invoices';
import { useInvoices } from '../../invoices/store';
import type { Invoice } from '../../invoices/types';
import type { MoreStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';
import { useSettled } from '../../returns/useSettled';
import InvoiceCard from './InvoiceCard';

type Props = NativeStackScreenProps<MoreStackParamList, 'Invoices'>;

const invoiceText = (i: Invoice) => [i.number, i.customerName, i.orderNumber];

export default function InvoicesScreen({ navigation, route }: Props) {
  const { invoices, ready } = useInvoices();
  const payments = useSettled();
  const { can } = useWorkspace();
  const [group, setGroup] = useState<InvoiceGroup>(
    route.params?.group ?? 'all',
  );
  const issued = useMemo(
    () => invoices.filter(i => i.status === 'issued'),
    [invoices],
  );
  const summary = useMemo(
    () => receivables(issued, payments, new Date()),
    [issued, payments],
  );
  const { query, setQuery, results } = useSearch(issued, invoiceText);
  const shown = useMemo(
    () =>
      results.filter(i =>
        inGroup(paymentStatus(i, payments, new Date()), group),
      ),
    [results, payments, group],
  );

  return (
    <ScreenSheet
      header={
        <AppBar title="Invoices" onBack={() => navigation.goBack()}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search invoice, customer or order"
          />
        </AppBar>
      }
    >
      <View style={styles.summary}>
        <View style={styles.figure}>
          <Text style={styles.figureLabel}>To collect</Text>
          <Text style={styles.figureValue}>
            {formatCompactRupees(summary.outstanding)}
          </Text>
        </View>
        <View style={styles.figure}>
          <Text style={styles.figureLabel}>Overdue</Text>
          <Text
            style={[styles.figureValue, summary.overdue > 0 && styles.late]}
          >
            {formatCompactRupees(summary.overdue)}
          </Text>
        </View>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chips}
      >
        {INVOICE_GROUPS.map(item => (
          <Chip
            key={item.id}
            label={item.label}
            on={item.id === group}
            onPress={() => setGroup(item.id)}
          />
        ))}
      </ScrollView>
      <FlatList
        data={shown}
        keyExtractor={i => i.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          ready ? (
            <Text style={styles.empty}>
              {issued.length === 0 ? 'No invoices yet' : 'No matching invoices'}
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <InvoiceCard
            invoice={item}
            payments={payments}
            onPress={() =>
              navigation.navigate('InvoiceDetail', { invoiceId: item.id })
            }
          />
        )}
      />
      {can('invoices.create') ? (
        <Fab
          label="NEW INVOICE"
          onPress={() => navigation.navigate('NewInvoice')}
        />
      ) : null}
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', gap: 12, padding: 16, paddingBottom: 0 },
  figure: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  figureLabel: { fontSize: 12, color: colors.muted },
  figureValue: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  late: { color: colors.error },
  chipScroll: { flexGrow: 0 },
  chips: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  list: { padding: 16, paddingTop: 4, paddingBottom: 110, gap: 10 },
  empty: { textAlign: 'center', marginTop: 48, color: colors.muted },
});
