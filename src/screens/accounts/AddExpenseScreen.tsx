import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ACCOUNT_LABEL,
  ACCOUNTS,
  EXPENSE_CATEGORIES,
  MoneyErrors,
  validateExpense,
} from '../../accounts/accounts';
import { useAccounts } from '../../accounts/store';
import type { Account } from '../../accounts/types';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import Chip from '../../components/Chip';
import { Card, Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import type { MoreStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import { decimalOnly } from '../../utils/input';

type Props = NativeStackScreenProps<MoreStackParamList, 'AddExpense'>;

export default function AddExpenseScreen({ navigation }: Props) {
  const { addExpense } = useAccounts();
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [account, setAccount] = useState<Account>('cash');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<MoneyErrors>({});

  const allowLeaving = useDiscardGuard(
    !!(amount || category || note),
    'Discard expense?',
  );
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const save = () => {
    const input = {
      amount: Number(amount) || 0,
      category,
      account,
      note: note.trim(),
    };
    const found = validateExpense(input);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() => addExpense(input));
  };

  return (
    <View style={styles.screen}>
      <AppBar title="Add Expense" onBack={() => navigation.goBack()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Card style={styles.card}>
          <Field
            label="Amount"
            required
            value={amount}
            onChangeText={text => {
              setAmount(decimalOnly(text));
              setErrors(c => ({ ...c, amount: undefined }));
            }}
            keyboardType="decimal-pad"
            error={errors.amount}
          />
          <Text style={styles.caption}>Category*</Text>
          <View style={styles.chips}>
            {EXPENSE_CATEGORIES.map(item => (
              <Chip
                key={item}
                label={item}
                on={item === category}
                onPress={() => {
                  setCategory(item);
                  setErrors(c => ({ ...c, category: undefined }));
                }}
              />
            ))}
          </View>
          {errors.category ? (
            <Text style={styles.error}>{errors.category}</Text>
          ) : null}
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
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'SAVE EXPENSE'}
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16 },
  caption: { marginTop: 8, fontSize: 12, color: colors.muted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10 },
  error: { color: colors.error, fontSize: 12 },
});
