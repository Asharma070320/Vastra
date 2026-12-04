import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ACCOUNT_LABEL,
  ACCOUNTS,
  MoneyErrors,
  validateSupplierPayment,
} from '../../accounts/accounts';
import { useAccounts } from '../../accounts/store';
import type { Account } from '../../accounts/types';
import { useAccountBooks } from '../../accounts/useAccountBooks';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import Chip from '../../components/Chip';
import { Card, Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import type { MoreStackParamList } from '../../navigation/types';
import { useSuppliers } from '../../suppliers/store';
import { colors } from '../../theme';
import { formatMoney } from '../../utils/format';
import { decimalOnly } from '../../utils/input';

type Props = NativeStackScreenProps<MoreStackParamList, 'PaySupplier'>;

export default function PaySupplierScreen({ navigation, route }: Props) {
  const { suppliers } = useSuppliers();
  const { paySupplier } = useAccounts();
  const books = useAccountBooks();
  const supplier = suppliers.find(s => s.id === route.params.supplierId);
  const owed = books.suppliers.find(s => s.id === route.params.supplierId);
  const due = Math.max(0, owed?.balance ?? 0);
  const [amount, setAmount] = useState(due > 0 ? String(due) : '');
  const [account, setAccount] = useState<Account>('cash');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<MoneyErrors>({});

  const allowLeaving = useDiscardGuard(
    amount !== (due > 0 ? String(due) : '') || !!note,
    'Discard payment?',
  );
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  if (!supplier) {
    return (
      <View style={styles.screen}>
        <AppBar title="Pay supplier" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const save = () => {
    const input = {
      supplierId: supplier.id,
      supplierName: supplier.name,
      amount: Number(amount) || 0,
      account,
      note: note.trim(),
    };
    const found = validateSupplierPayment(input);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() => paySupplier(input));
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={`Pay ${supplier.name}`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Card style={styles.card}>
          <Text style={styles.meta}>Owed so far</Text>
          <Text style={styles.due}>{formatMoney(due)}</Text>
        </Card>
        <Card style={styles.card}>
          <Field
            label="Amount"
            required
            value={amount}
            onChangeText={text => {
              setAmount(decimalOnly(text));
              setErrors({});
            }}
            keyboardType="decimal-pad"
            error={errors.amount}
          />
          <Text style={styles.caption}>Paid from</Text>
          <View style={styles.chips}>
            {ACCOUNTS.map(item => (
              <Chip
                key={item}
                label={ACCOUNT_LABEL[item]}
                on={item === account}
                onPress={() => setAccount(item)}
              />
            ))}
          </View>
          <Field label="Note" value={note} onChangeText={setNote} />
        </Card>
        <Text style={styles.hint}>
          Paying more than is owed is kept as an advance against future
          purchases.
        </Text>
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'RECORD PAYMENT'}
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16 },
  meta: { fontSize: 13, color: colors.muted },
  due: { marginTop: 4, fontSize: 22, fontWeight: '800', color: colors.text },
  caption: { marginTop: 8, fontSize: 12, color: colors.muted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10 },
  hint: { fontSize: 12, color: colors.muted },
});
