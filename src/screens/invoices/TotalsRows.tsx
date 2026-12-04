import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { OrderTotals } from '../../orders/totals';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';

type RowProps = { label: string; value: string; bold?: boolean };

export function MoneyRow({ label, value, bold }: RowProps) {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, bold && styles.bold]}>{label}</Text>
      <Text style={[styles.value, bold && styles.bold]}>{value}</Text>
    </View>
  );
}

/** Subtotal, discount, GST and total for an invoice or a draft. */
export default function TotalsRows({
  totals,
  gstPercent,
}: {
  totals: OrderTotals;
  gstPercent: number;
}) {
  return (
    <>
      <MoneyRow label="Subtotal" value={formatCompactRupees(totals.subtotal)} />
      {totals.discount > 0 ? (
        <MoneyRow
          label="Discount"
          value={`-${formatCompactRupees(totals.discount)}`}
        />
      ) : null}
      <MoneyRow
        label={`GST ${gstPercent}%`}
        value={formatCompactRupees(totals.tax)}
      />
      <MoneyRow label="Total" value={formatCompactRupees(totals.total)} bold />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  label: { fontSize: 14, color: colors.muted },
  value: { fontSize: 14, color: colors.text },
  bold: { fontWeight: '800', color: colors.text },
});
