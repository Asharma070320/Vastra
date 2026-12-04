import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import Chip from '../../components/Chip';
import { Card, Field, NavRow } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import { useInvoices } from '../../invoices/store';
import type { MoreStackParamList } from '../../navigation/types';
import { usePurchases } from '../../purchase/store';
import {
  KIND_COPY,
  pickedLines,
  REASONS,
  returnableFromInvoice,
  returnableFromPurchase,
  returnTotal,
  validateReturn,
} from '../../returns/returns';
import type { ReturnErrors } from '../../returns/returns';
import { useReturns } from '../../returns/store';
import type { NewReturn, ReturnReason } from '../../returns/types';
import { colors } from '../../theme';
import { formatCompactRupees, formatMoney } from '../../utils/format';
import { digitsOnly } from '../../utils/input';

type Props = NativeStackScreenProps<MoreStackParamList, 'NewReturn'>;

export default function NewReturnScreen({ navigation, route }: Props) {
  const { kind } = route.params;
  const copy = KIND_COPY[kind];
  const { invoices } = useInvoices();
  const { purchases } = usePurchases();
  const { returns, createReturn } = useReturns();
  const [sourceId, setSourceId] = useState<string | undefined>();
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [reason, setReason] = useState<ReturnReason>('Damaged');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<ReturnErrors>({});

  const allowLeaving = useDiscardGuard(!!sourceId, 'Discard return?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const picked = route.params.sourceId;
  useEffect(() => {
    if (picked) {
      setSourceId(picked);
      setTyped({});
      setErrors({});
    }
  }, [picked]);

  const invoice =
    kind === 'sales' ? invoices.find(i => i.id === sourceId) : undefined;
  const order =
    kind === 'purchase' ? purchases.find(o => o.id === sourceId) : undefined;
  const available = useMemo(() => {
    if (invoice) {
      return returnableFromInvoice(invoice, returns);
    }
    return order ? returnableFromPurchase(order, returns) : [];
  }, [invoice, order, returns]);

  const numbers = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(typed).map(([key, text]) => [key, Number(text) || 0]),
      ),
    [typed],
  );
  const discount = invoice?.discountPercent ?? 0;
  const gst = invoice?.gstPercent ?? order?.gstPercent ?? 0;
  const lines = pickedLines(available, numbers);
  const value = returnTotal({
    lines,
    discountPercent: discount,
    gstPercent: gst,
  });
  const sourceNumber = invoice?.number ?? order?.number;
  const partyName = invoice?.customerName ?? order?.supplierName ?? '';

  const save = () => {
    const found = validateReturn(!!sourceNumber, available, numbers);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    const input: NewReturn = {
      kind,
      sourceId: sourceId as string,
      sourceNumber: sourceNumber as string,
      partyId: (invoice?.customerId ?? order?.supplierId) as string,
      partyName,
      lines,
      discountPercent: discount,
      gstPercent: gst,
      reason,
      note: note.trim(),
    };
    saveAndLeave(() => createReturn(input));
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={kind === 'sales' ? 'New sales return' : 'New purchase return'}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <NavRow
          title={sourceNumber ?? copy.pick}
          subtitle={sourceNumber ? partyName : undefined}
          onPress={() => navigation.navigate('PickReturnSource', { kind })}
        />
        {errors.source ? (
          <Text style={styles.error}>{errors.source}</Text>
        ) : null}

        {sourceNumber ? (
          <Card>
            <Text style={styles.heading}>Quantity to return</Text>
            {available.map(line => (
              <View key={line.key} style={styles.line}>
                <View style={styles.lineText}>
                  <Text style={styles.name}>{line.name}</Text>
                  <Text style={styles.meta}>
                    up to {line.max} × {formatCompactRupees(line.rate)}
                  </Text>
                </View>
                <View style={styles.qty}>
                  <Field
                    label="Qty"
                    value={typed[line.key] ?? ''}
                    onChangeText={text => {
                      setTyped(c => ({ ...c, [line.key]: digitsOnly(text) }));
                      setErrors({});
                    }}
                    keyboardType="number-pad"
                  />
                </View>
              </View>
            ))}
            {errors.qty ? <Text style={styles.error}>{errors.qty}</Text> : null}
          </Card>
        ) : null}

        <Card>
          <Text style={styles.heading}>Reason</Text>
          <View style={styles.chips}>
            {REASONS.map(r => (
              <Chip
                key={r}
                label={r}
                on={r === reason}
                onPress={() => setReason(r)}
              />
            ))}
          </View>
          <Field label="Notes" value={note} onChangeText={setNote} />
        </Card>

        {lines.length > 0 ? (
          <Text style={styles.total}>
            {copy.note} value {formatMoney(value)}
          </Text>
        ) : null}
        <Text style={styles.note}>{copy.effect}</Text>
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'SAVE RETURN'}
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingBottom: 32 },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  lineText: { flex: 1 },
  qty: { width: 90 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { marginTop: 2, fontSize: 12, color: colors.muted },
  error: { color: colors.error, fontSize: 12, marginTop: 6, marginLeft: 16 },
  total: {
    marginHorizontal: 16,
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  note: { margin: 16, fontSize: 12, color: colors.muted },
});
