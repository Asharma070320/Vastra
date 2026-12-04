import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import Chip from '../../components/Chip';
import { Card, Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import {
  balanceOf,
  MODE_LABEL,
  PAYMENT_MODES,
  PaymentErrors,
  referenceLabel,
  validatePayment,
} from '../../invoices/invoices';
import { useInvoices } from '../../invoices/store';
import type { PaymentMode } from '../../invoices/types';
import type { MoreStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';
import { decimalOnly } from '../../utils/input';

type Props = NativeStackScreenProps<MoreStackParamList, 'RecordPayment'>;

export default function RecordPaymentScreen({ navigation, route }: Props) {
  const { invoices, payments, recordPayment } = useInvoices();
  const invoice = invoices.find(i => i.id === route.params.invoiceId);
  const balance = invoice ? balanceOf(invoice, payments) : 0;
  const [amount, setAmount] = useState(String(balance));
  const [mode, setMode] = useState<PaymentMode>('cash');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<PaymentErrors>({});

  const allowLeaving = useDiscardGuard(
    amount !== String(balance) || !!reference || !!note,
    'Discard receipt?',
  );
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  if (!invoice) {
    return (
      <View style={styles.screen}>
        <AppBar title="Receipt" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const save = () => {
    const input = {
      amount: Number(amount) || 0,
      mode,
      reference: reference.trim(),
      note: note.trim(),
    };
    const found = validatePayment(input, balance);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() => recordPayment(invoice.id, input));
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={`Receipt · ${invoice.number}`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Card style={styles.card}>
          <Text style={styles.meta}>{invoice.customerName}</Text>
          <Text style={styles.due}>
            Balance due {formatCompactRupees(balance)}
          </Text>
        </Card>

        <Card style={styles.card}>
          <Field
            label="Amount received"
            required
            value={amount}
            onChangeText={text => {
              setAmount(decimalOnly(text));
              setErrors(c => ({ ...c, amount: undefined }));
            }}
            keyboardType="decimal-pad"
            error={errors.amount}
          />
          <Text style={styles.caption}>Paid by</Text>
          <View style={styles.modes}>
            {PAYMENT_MODES.map(item => (
              <Chip
                key={item}
                label={MODE_LABEL[item]}
                on={item === mode}
                onPress={() => {
                  setMode(item);
                  setErrors(c => ({ ...c, reference: undefined }));
                }}
              />
            ))}
          </View>
          <Field
            label={referenceLabel(mode)}
            required={mode === 'upi' || mode === 'bank' || mode === 'cheque'}
            value={reference}
            onChangeText={text => {
              setReference(text);
              setErrors(c => ({ ...c, reference: undefined }));
            }}
            autoCapitalize="characters"
            error={errors.reference}
          />
          <Field label="Note" value={note} onChangeText={setNote} />
        </Card>
        <Text style={styles.note}>
          A part payment is fine; the rest stays due on the invoice.
        </Text>
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'RECORD RECEIPT'}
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
  meta: { fontSize: 14, color: colors.muted },
  due: { marginTop: 4, fontSize: 20, fontWeight: '800', color: colors.text },
  caption: { marginTop: 8, fontSize: 12, color: colors.muted },
  modes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10 },
  note: { fontSize: 12, color: colors.muted },
});
