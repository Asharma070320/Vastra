import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card } from '../../components/FormBits';
import StatusBadge from '../../components/StatusBadge';
import { useWorkspace } from '../../hooks/useWorkspace';
import {
  balanceOf,
  invoiceText,
  invoiceTotals,
  MODE_LABEL,
  PAYMENT_LABEL,
  paidOf,
  paymentsFor,
  paymentStatus,
} from '../../invoices/invoices';
import { useInvoices } from '../../invoices/store';
import type { MoreStackParamList } from '../../navigation/types';
import { formatDateTime, formatDisplayDate } from '../../orders/dates';
import { lineAmount } from '../../orders/totals';
import { useSettled } from '../../returns/useSettled';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';
import { PAYMENT_TONE } from './paymentTone';
import TotalsRows, { MoneyRow } from './TotalsRows';

type Props = NativeStackScreenProps<MoreStackParamList, 'InvoiceDetail'>;

export default function InvoiceDetailScreen({ navigation, route }: Props) {
  const { invoices, payments, cancelInvoice } = useInvoices();
  const settled = useSettled();
  const { can } = useWorkspace();
  const invoice = invoices.find(i => i.id === route.params.invoiceId);

  if (!invoice) {
    return (
      <View style={styles.screen}>
        <AppBar title="Invoice" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const cancelled = invoice.status === 'cancelled';
  const status = paymentStatus(invoice, settled, new Date());
  const balance = balanceOf(invoice, settled);
  const credited = paidOf(settled, invoice.id) - paidOf(payments, invoice.id);
  const received = paymentsFor(payments, invoice.id);
  const mayCancel =
    !cancelled &&
    received.length === 0 &&
    credited === 0 &&
    can('invoices.create');

  const confirmCancel = () =>
    Alert.alert(
      'Cancel invoice?',
      `${invoice.number} will be voided and its items can be billed again.`,
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Cancel invoice',
          style: 'destructive',
          onPress: () => {
            cancelInvoice(invoice.id).then(done => {
              if (done) {
                navigation.goBack();
              }
            });
          },
        },
      ],
    );

  return (
    <View style={styles.screen}>
      <AppBar title={invoice.number} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Text style={styles.customer}>{invoice.customerName}</Text>
          <Text style={styles.meta}>Order {invoice.orderNumber}</Text>
          <Text style={styles.meta}>
            Billed {formatDisplayDate(invoice.issueDate)} · Due{' '}
            {formatDisplayDate(invoice.dueDate)}
          </Text>
          <View style={styles.badge}>
            {cancelled ? (
              <StatusBadge label="Cancelled" tone="danger" />
            ) : (
              <StatusBadge
                label={PAYMENT_LABEL[status]}
                tone={PAYMENT_TONE[status]}
              />
            )}
          </View>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.heading}>Items</Text>
          {invoice.lines.map(line => (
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
          <TotalsRows
            totals={invoiceTotals(invoice)}
            gstPercent={invoice.gstPercent}
          />
          {!cancelled ? (
            <>
              <MoneyRow
                label="Received"
                value={formatCompactRupees(paidOf(payments, invoice.id))}
              />
              {credited > 0 ? (
                <MoneyRow
                  label="Credit notes"
                  value={formatCompactRupees(credited)}
                />
              ) : null}
              <MoneyRow
                label="Balance due"
                value={formatCompactRupees(balance)}
                bold
              />
            </>
          ) : null}
        </Card>

        {received.length > 0 ? (
          <Card style={styles.card}>
            <Text style={styles.heading}>Receipts</Text>
            {received.map(payment => (
              <View key={payment.id} style={styles.line}>
                <View style={styles.lineText}>
                  <Text style={styles.name}>
                    {MODE_LABEL[payment.mode]}
                    {payment.reference ? ` · ${payment.reference}` : ''}
                  </Text>
                  <Text style={styles.meta}>
                    {formatDateTime(payment.at)}
                    {payment.note ? ` · ${payment.note}` : ''}
                  </Text>
                </View>
                <Text style={styles.name}>
                  {formatCompactRupees(payment.amount)}
                </Text>
              </View>
            ))}
          </Card>
        ) : null}

        {invoice.notes ? (
          <Card style={styles.card}>
            <Text style={styles.heading}>Notes</Text>
            <Text style={styles.meta}>{invoice.notes}</Text>
          </Card>
        ) : null}

        {!cancelled ? (
          <Pressable
            style={styles.outline}
            onPress={() =>
              Share.share({ message: invoiceText(invoice, payments) })
            }
          >
            <Text style={styles.outlineText}>SHARE INVOICE</Text>
          </Pressable>
        ) : null}
        {mayCancel ? (
          <Pressable style={styles.cancel} onPress={confirmCancel}>
            <Text style={styles.cancelText}>CANCEL INVOICE</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      {!cancelled && balance > 0 && can('payments.record') ? (
        <BottomButton
          label="RECORD RECEIPT"
          onPress={() =>
            navigation.navigate('RecordPayment', { invoiceId: invoice.id })
          }
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16 },
  customer: { fontSize: 18, fontWeight: '800', color: colors.text },
  meta: { marginTop: 4, fontSize: 13, color: colors.muted },
  badge: { marginTop: 10 },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  lineText: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  outline: {
    height: 46,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  cancel: { height: 44, alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: colors.error, fontWeight: '800', fontSize: 13 },
});
