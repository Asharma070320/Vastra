import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { lotsFor } from '../../inventory/lots';
import { warehouseName } from '../../inventory/warehouses';
import type { StockEntry } from '../../inventory/types';
import { formatDateTime } from '../../orders/dates';
import { colors } from '../../theme';

type Props = { entries: readonly StockEntry[]; designId: string };

/** The batches still on the shelf, oldest first. */
export default function LotsCard({ entries, designId }: Props) {
  const lots = useMemo(
    () => lotsFor(entries, designId, Date.now()),
    [entries, designId],
  );
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Batches</Text>
      {lots.length === 0 ? (
        <Text style={styles.empty}>No received batches in stock</Text>
      ) : (
        lots.map(lot => (
          <View key={lot.movementId} style={styles.row}>
            <View style={styles.text}>
              <Text style={styles.label}>{lot.note || 'Stock received'}</Text>
              <Text style={styles.sub}>
                {warehouseName(lot.warehouseId)} · {formatDateTime(lot.at)} ·{' '}
                {lot.ageDays === 0 ? 'today' : `${lot.ageDays} days old`}
              </Text>
            </View>
            <Text style={styles.qty}>
              {lot.remaining}
              {lot.remaining !== lot.received ? ` of ${lot.received}` : ''}
            </Text>
          </View>
        ))
      )}
      <Text style={styles.note}>
        Stock sold or sent out is counted against the oldest batch first.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  title: { fontSize: 16, fontWeight: '800', color: colors.text },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  text: { flex: 1 },
  label: { fontSize: 14, color: colors.text },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  qty: { fontSize: 14, fontWeight: '800', color: colors.text },
  empty: { textAlign: 'center', color: colors.muted },
  note: { fontSize: 12, color: colors.muted },
});
