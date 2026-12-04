import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ACCOUNT_LABEL, ACCOUNTS } from '../../accounts/accounts';
import type { Account } from '../../accounts/types';
import { useAccountBooks } from '../../accounts/useAccountBooks';
import AppBar from '../../components/AppBar';
import Chip from '../../components/Chip';
import ScreenSheet from '../../components/ScreenSheet';
import type { MoreStackParamList } from '../../navigation/types';
import { formatDateTime } from '../../orders/dates';
import { colors } from '../../theme';
import { formatMoney } from '../../utils/format';

type Props = NativeStackScreenProps<MoreStackParamList, 'CashBook'>;

type Filter = 'all' | Account;

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  ...ACCOUNTS.map(id => ({ id, label: ACCOUNT_LABEL[id] })),
];

export default function CashBookScreen({ navigation }: Props) {
  const { entries, balances } = useAccountBooks();
  const [filter, setFilter] = useState<Filter>('all');
  const shown = useMemo(
    () =>
      filter === 'all' ? entries : entries.filter(e => e.account === filter),
    [entries, filter],
  );
  const balance = filter === 'all' ? balances.total : balances[filter];

  return (
    <ScreenSheet
      header={
        <AppBar title="Cash & bank book" onBack={() => navigation.goBack()} />
      }
    >
      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>Balance</Text>
        <Text style={styles.summaryValue}>{formatMoney(balance)}</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chips}
      >
        {FILTERS.map(item => (
          <Chip
            key={item.id}
            label={item.label}
            on={item.id === filter}
            onPress={() => setFilter(item.id)}
          />
        ))}
      </ScrollView>
      <FlatList
        data={shown}
        keyExtractor={e => e.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No entries yet</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.meta} numberOfLines={1}>
                {[item.subtitle, ACCOUNT_LABEL[item.account]]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
              <Text style={styles.meta}>{formatDateTime(item.at)}</Text>
            </View>
            <Text style={[styles.amount, item.amount < 0 && styles.out]}>
              {item.amount < 0 ? '-' : '+'}
              {formatMoney(Math.abs(item.amount))}
            </Text>
          </View>
        )}
      />
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  summary: {
    margin: 16,
    marginBottom: 0,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  summaryLabel: { fontSize: 12, color: colors.muted },
  summaryValue: {
    marginTop: 4,
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
  chipScroll: { flexGrow: 0 },
  chips: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  list: { padding: 16, paddingTop: 4, paddingBottom: 32, gap: 10 },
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
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { marginTop: 2, fontSize: 12, color: colors.muted },
  amount: { fontSize: 15, fontWeight: '800', color: colors.primary },
  out: { color: colors.error },
});
