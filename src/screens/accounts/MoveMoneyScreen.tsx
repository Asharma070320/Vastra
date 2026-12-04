import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ACCOUNT_LABEL, ACCOUNTS, validateMove } from '../../accounts/accounts';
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
import { colors } from '../../theme';
import { formatMoney } from '../../utils/format';
import { decimalOnly } from '../../utils/input';

type Props = NativeStackScreenProps<MoreStackParamList, 'MoveMoney'>;
type Mode = 'transfer' | 'opening';

export default function MoveMoneyScreen({ navigation }: Props) {
  const { addMove } = useAccounts();
  const { balances } = useAccountBooks();
  const [mode, setMode] = useState<Mode>('transfer');
  const [from, setFrom] = useState<Account>('cash');
  const [to, setTo] = useState<Account>('bank');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<{ amount?: string; account?: string }>(
    {},
  );

  const allowLeaving = useDiscardGuard(!!(amount || note), 'Discard this?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const pickFrom = (account: Account) => {
    setFrom(account);
    setTo(account === 'cash' ? 'bank' : 'cash');
    setErrors({});
  };

  const save = () => {
    const input = {
      kind: mode,
      from: mode === 'transfer' ? from : undefined,
      to,
      amount: Number(amount) || 0,
      note: note.trim(),
    };
    const found = validateMove(input, balances[from]);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() => addMove(input));
  };

  return (
    <View style={styles.screen}>
      <AppBar title="Move Money" onBack={() => navigation.goBack()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Card style={styles.card}>
          <View style={styles.chips}>
            <Chip
              label="Transfer"
              on={mode === 'transfer'}
              onPress={() => setMode('transfer')}
            />
            <Chip
              label="Opening balance"
              on={mode === 'opening'}
              onPress={() => setMode('opening')}
            />
          </View>

          {mode === 'transfer' ? (
            <>
              <Text style={styles.caption}>From</Text>
              <View style={styles.chips}>
                {ACCOUNTS.map(item => (
                  <Chip
                    key={item}
                    label={ACCOUNT_LABEL[item]}
                    on={item === from}
                    onPress={() => pickFrom(item)}
                  />
                ))}
              </View>
              <Text style={styles.hint}>
                {ACCOUNT_LABEL[from]} holds {formatMoney(balances[from])}, goes
                to {ACCOUNT_LABEL[to]}
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.caption}>Account</Text>
              <View style={styles.chips}>
                {ACCOUNTS.map(item => (
                  <Chip
                    key={item}
                    label={ACCOUNT_LABEL[item]}
                    on={item === to}
                    onPress={() => setTo(item)}
                  />
                ))}
              </View>
              <Text style={styles.hint}>
                Money this account already held when you started using the app.
              </Text>
            </>
          )}
          {errors.account ? (
            <Text style={styles.error}>{errors.account}</Text>
          ) : null}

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
          <Field label="Note" value={note} onChangeText={setNote} />
        </Card>
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : mode === 'transfer' ? 'TRANSFER' : 'SAVE'}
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
  hint: { fontSize: 13, color: colors.muted, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10 },
  error: { color: colors.error, fontSize: 12 },
});
