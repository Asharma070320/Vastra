import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import StatusBadge from '../../components/StatusBadge';
import {
  balanceOf,
  invoiceTotals,
  PAYMENT_LABEL,
  paymentStatus,
} from '../../invoices/invoices';
import type { Invoice, Payment } from '../../invoices/types';
import { formatDisplayDate } from '../../orders/dates';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';
import { PAYMENT_TONE } from './paymentTone';

type Props = {
  invoice: Invoice;
  payments: readonly Payment[];
  onPress: () => void;
};

export default function InvoiceCard({ invoice, payments, onPress }: Props) {
  const status = paymentStatus(invoice, payments, new Date());
  const balance = balanceOf(invoice, payments);
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.top}>
        <Text style={styles.number}>{invoice.number}</Text>
        <Text style={styles.total}>
          {formatCompactRupees(invoiceTotals(invoice).total)}
        </Text>
      </View>
      <Text style={styles.sub} numberOfLines={1}>
        {invoice.customerName} · {invoice.orderNumber}
      </Text>
      <View style={styles.bottom}>
        <StatusBadge
          label={PAYMENT_LABEL[status]}
          tone={PAYMENT_TONE[status]}
        />
        <Text style={styles.meta}>
          {balance > 0
            ? `${formatCompactRupees(balance)} due ${formatDisplayDate(
                invoice.dueDate,
              )}`
            : `Billed ${formatDisplayDate(invoice.issueDate)}`}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  number: { fontSize: 16, fontWeight: '800', color: colors.text },
  total: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: { marginTop: 4, fontSize: 14, color: colors.muted },
  bottom: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  meta: { fontSize: 12, color: colors.muted },
});
