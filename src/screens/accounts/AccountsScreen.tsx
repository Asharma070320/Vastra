import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAccountBooks } from '../../accounts/useAccountBooks';
import AppBar from '../../components/AppBar';
import Icon from '../../components/Icon';
import ScreenSheet from '../../components/ScreenSheet';
import type { MoreStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import { formatMoney } from '../../utils/format';

type Props = NativeStackScreenProps<MoreStackParamList, 'Accounts'>;

function Figure({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.figure}>
      <Text style={styles.figureLabel}>{label}</Text>
      <Text style={[styles.figureValue, value < 0 && styles.negative]}>
        {formatMoney(value)}
      </Text>
    </View>
  );
}

function Row({
  title,
  hint,
  onPress,
}: {
  title: string;
  hint: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowHint}>{hint}</Text>
      </View>
      <Icon name="chevron-right" size={20} color={colors.muted} />
    </Pressable>
  );
}

export default function AccountsScreen({ navigation }: Props) {
  const books = useAccountBooks();

  return (
    <ScreenSheet
      header={<AppBar title="Accounts" onBack={() => navigation.goBack()} />}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.figures}>
          <Figure label="Cash in hand" value={books.balances.cash} />
          <Figure label="Bank" value={books.balances.bank} />
        </View>
        <View style={styles.figures}>
          <Figure label="Customers owe" value={books.overview.receivable} />
          <Figure label="Owed to karigars" value={books.overview.karigarDue} />
        </View>
        <View style={styles.figures}>
          <Figure
            label="Owed to suppliers"
            value={books.overview.supplierDue}
          />
          <View style={styles.spacer} />
        </View>

        <Row
          title="Cash & bank book"
          hint="Every receipt and payment"
          onPress={() => navigation.navigate('CashBook')}
        />
        <Row
          title="Customer ledger"
          hint="Billed, received and balance"
          onPress={() => navigation.navigate('Ledgers', { party: 'customer' })}
        />
        <Row
          title="Karigar ledger"
          hint="Earned, paid and balance"
          onPress={() => navigation.navigate('Ledgers', { party: 'karigar' })}
        />
        <Row
          title="Supplier ledger"
          hint="Received, paid and balance"
          onPress={() => navigation.navigate('Ledgers', { party: 'supplier' })}
        />
        <Row
          title="Move money"
          hint="Cash to bank, or set an opening balance"
          onPress={() => navigation.navigate('MoveMoney')}
        />
        <Row
          title="Expenses"
          hint="Rent, salary, transport and more"
          onPress={() => navigation.navigate('Expenses')}
        />
      </ScrollView>
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  figures: { flexDirection: 'row', gap: 12 },
  spacer: { flex: 1 },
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
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  negative: { color: colors.error },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  rowHint: { marginTop: 2, fontSize: 13, color: colors.muted },
});
