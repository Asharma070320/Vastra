import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card, Field, NavRow } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import {
  addDays,
  InvoiceErrors,
  invoiceableLines,
  validateInvoice,
} from '../../invoices/invoices';
import { useInvoices } from '../../invoices/store';
import type { MoreStackParamList } from '../../navigation/types';
import {
  formatDisplayDate,
  parseDeliveryDate,
  toIsoDate,
} from '../../orders/dates';
import { useOrders } from '../../orders/store';
import { lineAmount, orderTotals } from '../../orders/totals';
import { useSettings } from '../../settings/store';
import { usePacking } from '../../packing/store';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';
import TotalsRows from './TotalsRows';

type Props = NativeStackScreenProps<MoreStackParamList, 'NewInvoice'>;

export default function NewInvoiceScreen({ navigation, route }: Props) {
  const { settings } = useSettings();
  const { orders } = useOrders();
  const { packages } = usePacking();
  const { invoices, createInvoice } = useInvoices();
  const [orderId, setOrderId] = useState<string | undefined>();
  const [dueText, setDueText] = useState(() =>
    formatDisplayDate(addDays(toIsoDate(new Date()), settings.creditDays)),
  );
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<InvoiceErrors>({});

  const allowLeaving = useDiscardGuard(!!orderId, 'Discard invoice?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const pickedId = route.params?.orderId;
  useEffect(() => {
    if (pickedId) {
      setOrderId(pickedId);
      setErrors({});
    }
  }, [pickedId]);

  const order = orders.find(o => o.id === orderId) ?? null;
  const lines = useMemo(
    () => (order ? invoiceableLines(order, packages, invoices) : []),
    [order, packages, invoices],
  );
  const totals = order
    ? orderTotals(lines, order.discountPercent, order.gstPercent)
    : null;

  const save = () => {
    const today = new Date();
    const dueDate = parseDeliveryDate(dueText, today);
    const found = validateInvoice(order, lines, dueDate);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    const target = order!;
    saveAndLeave(() =>
      createInvoice({
        orderId: target.id,
        orderNumber: target.number,
        customerId: target.customerId,
        customerName: target.customerName,
        lines,
        discountPercent: target.discountPercent,
        gstPercent: target.gstPercent,
        issueDate: toIsoDate(today),
        dueDate: dueDate!,
        notes: notes.trim(),
      }),
    );
  };

  return (
    <View style={styles.screen}>
      <AppBar title="New Invoice" onBack={() => navigation.goBack()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <NavRow
          title={order ? order.number : 'SELECT ORDER'}
          subtitle={order ? order.customerName : undefined}
          onPress={() => navigation.navigate('PickInvoiceOrder')}
        />
        {errors.order ? <Text style={styles.error}>{errors.order}</Text> : null}

        {order && totals ? (
          <Card>
            <Text style={styles.heading}>Dispatched, not yet billed</Text>
            {lines.map(line => (
              <View key={line.designId} style={styles.line}>
                <View style={styles.lineText}>
                  <Text style={styles.name}>{line.name}</Text>
                  <Text style={styles.meta}>
                    {line.qty} × {formatCompactRupees(line.rate)}
                  </Text>
                </View>
                <Text style={styles.name}>
                  {formatCompactRupees(lineAmount(line))}
                </Text>
              </View>
            ))}
            <TotalsRows totals={totals} gstPercent={order.gstPercent} />
          </Card>
        ) : null}

        <Card>
          <Field
            label="Due date (DD/MM/YYYY)"
            required
            value={dueText}
            onChangeText={text => {
              setDueText(text);
              setErrors(c => ({ ...c, dueDate: undefined }));
            }}
            keyboardType="numbers-and-punctuation"
            error={errors.dueDate}
          />
          <Field label="Notes" value={notes} onChangeText={setNotes} />
        </Card>
        <Text style={styles.note}>
          Tax and numbering are worked out here for now; the server will take
          over later.
        </Text>
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'CREATE INVOICE'}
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
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { marginTop: 2, fontSize: 12, color: colors.muted },
  error: { color: colors.error, fontSize: 12, marginTop: 6, marginLeft: 16 },
  note: { margin: 16, fontSize: 12, color: colors.muted },
});
