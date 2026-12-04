import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ACCOUNT_LABEL } from '../../accounts/accounts';
import { useAccounts } from '../../accounts/store';
import AppBar from '../../components/AppBar';
import Fab from '../../components/Fab';
import ScreenSheet from '../../components/ScreenSheet';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { MoreStackParamList } from '../../navigation/types';
import { formatDateTime } from '../../orders/dates';
import { colors } from '../../theme';
import { formatMoney } from '../../utils/format';

type Props = NativeStackScreenProps<MoreStackParamList, 'Expenses'>;

export default function ExpensesScreen({ navigation }: Props) {
  const { expenses, ready } = useAccounts();
  const { can } = useWorkspace();

  return (
    <ScreenSheet
      header={<AppBar title="Expenses" onBack={() => navigation.goBack()} />}
    >
      <FlatList
        data={expenses}
        keyExtractor={e => e.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          ready ? <Text style={styles.empty}>No expenses yet</Text> : undefined
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.title}>{item.category}</Text>
              <Text style={styles.meta} numberOfLines={1}>
                {[item.note, ACCOUNT_LABEL[item.account]]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
              <Text style={styles.meta}>{formatDateTime(item.at)}</Text>
            </View>
            <Text style={styles.amount}>{formatMoney(item.amount)}</Text>
          </View>
        )}
      />
      {can('accounts.manage') ? (
        <Fab
          label="ADD EXPENSE"
          onPress={() => navigation.navigate('AddExpense')}
        />
      ) : null}
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 110, gap: 10 },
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
  amount: { fontSize: 15, fontWeight: '800', color: colors.text },
});
