import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAccountBooks } from '../../accounts/useAccountBooks';
import AppBar from '../../components/AppBar';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import { useSearch } from '../../hooks/useSearch';
import type { MoreStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import { formatMoney } from '../../utils/format';
import { PARTY_COPY } from './partyCopy';

type Props = NativeStackScreenProps<MoreStackParamList, 'Ledgers'>;

const BOOK_ROWS = {
  customer: (b: ReturnType<typeof useAccountBooks>) => b.customers,
  karigar: (b: ReturnType<typeof useAccountBooks>) => b.karigars,
  supplier: (b: ReturnType<typeof useAccountBooks>) => b.suppliers,
};

/** Customers, karigars or suppliers with what each owes or is owed. */
export default function LedgersScreen({ navigation, route }: Props) {
  const { party } = route.params;
  const copy = PARTY_COPY[party];
  const books = useAccountBooks();
  const rows = BOOK_ROWS[party](books);
  const { query, setQuery, results } = useSearch(
    rows,
    useMemo(() => (row: (typeof rows)[number]) => [row.name], []),
  );

  return (
    <ScreenSheet
      header={
        <AppBar title={copy.title} onBack={() => navigation.goBack()}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder={copy.search}
          />
        </AppBar>
      }
    >
      <FlatList
        data={results}
        keyExtractor={r => r.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>{copy.empty}</Text>}
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
              navigation.navigate('LedgerDetail', {
                party,
                partyId: item.id,
              })
            }
          >
            <View style={styles.rowText}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>
                {copy.increase} {formatMoney(item.increase)} · {copy.decrease}{' '}
                {formatMoney(item.decrease)}
              </Text>
            </View>
            <View style={styles.balance}>
              <Text style={[styles.amount, item.balance < 0 && styles.advance]}>
                {formatMoney(Math.abs(item.balance))}
              </Text>
              <Text style={styles.meta}>
                {item.balance < 0 ? copy.advance : copy.due}
              </Text>
            </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  rowText: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { marginTop: 2, fontSize: 12, color: colors.muted },
  balance: { alignItems: 'flex-end' },
  amount: { fontSize: 16, fontWeight: '800', color: colors.text },
  advance: { color: colors.primary },
});
