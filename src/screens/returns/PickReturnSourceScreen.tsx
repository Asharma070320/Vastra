import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import { useSearch } from '../../hooks/useSearch';
import { useInvoices } from '../../invoices/store';
import type { MoreStackParamList } from '../../navigation/types';
import { usePurchases } from '../../purchase/store';
import { invoiceReturnable, purchaseReturnable } from '../../returns/returns';
import { useReturns } from '../../returns/store';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'PickReturnSource'>;

type Source = { id: string; number: string; party: string };

/** Invoices (sales) or purchase orders (purchase) that still have something to return. */
export default function PickReturnSourceScreen({ navigation, route }: Props) {
  const { kind } = route.params;
  const { invoices } = useInvoices();
  const { purchases } = usePurchases();
  const { returns } = useReturns();
  const sources = useMemo<Source[]>(
    () =>
      kind === 'sales'
        ? invoiceReturnable(invoices, returns).map(i => ({
            id: i.id,
            number: i.number,
            party: i.customerName,
          }))
        : purchaseReturnable(purchases, returns).map(o => ({
            id: o.id,
            number: o.number,
            party: o.supplierName,
          })),
    [kind, invoices, purchases, returns],
  );
  const { query, setQuery, results } = useSearch(sources, (s: Source) => [
    s.number,
    s.party,
  ]);

  return (
    <ScreenSheet
      header={
        <AppBar
          title={kind === 'sales' ? 'Select invoice' : 'Select purchase order'}
          onBack={() => navigation.goBack()}
        >
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search by number or name"
          />
        </AppBar>
      }
    >
      <FlatList
        data={results}
        keyExtractor={s => s.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>Nothing left to return</Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
              navigation.popTo('NewReturn', { kind, sourceId: item.id })
            }
          >
            <Text style={styles.name}>{item.number}</Text>
            <Text style={styles.sub}>{item.party}</Text>
          </Pressable>
        )}
      />
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10 },
  empty: { textAlign: 'center', marginTop: 48, color: colors.muted },
  row: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  sub: { marginTop: 2, fontSize: 13, color: colors.muted },
});
