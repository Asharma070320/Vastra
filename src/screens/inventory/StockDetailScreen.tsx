import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCatalog } from '../../catalog/store';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { formatDateTime } from '../../orders/dates';
import { useWorkspace } from '../../hooks/useWorkspace';
import { isLowStock, stockOf } from '../../inventory/ledger';
import { useInventory } from '../../inventory/store';
import { BUCKETS } from '../../inventory/types';
import {
  BUCKET_LABEL,
  KIND_LABEL,
  WAREHOUSES,
  warehouseName,
} from '../../inventory/warehouses';
import StatusBadge from '../../components/StatusBadge';
import type { InventoryStackParamList } from '../../navigation/types';
import LotsCard from './LotsCard';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<InventoryStackParamList, 'StockDetail'>;

const HISTORY_LIMIT = 30;

export default function StockDetailScreen({ navigation, route }: Props) {
  const { designId } = route.params;
  const { designs } = useCatalog();
  const { entries } = useInventory();
  const { can } = useWorkspace();
  const design = designs.find(d => d.id === designId);

  const levels = useMemo(() => stockOf(entries, designId), [entries, designId]);
  const history = useMemo(
    () => entries.filter(e => e.designId === designId).slice(0, HISTORY_LIMIT),
    [entries, designId],
  );

  if (!design) {
    return (
      <View style={styles.screen}>
        <AppBar title="Stock" onBack={() => navigation.goBack()} />
        <Text style={styles.empty}>This design no longer exists</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <AppBar title={design.name} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.headRow}>
            <Text style={styles.cardTitle}>Stock</Text>
            {isLowStock(levels.available, design.minStock) ? (
              <StatusBadge
                label={`Low (min ${design.minStock})`}
                tone="warning"
              />
            ) : null}
          </View>
          {BUCKETS.map(bucket => (
            <View key={bucket} style={styles.row}>
              <Text style={styles.rowLabel}>{BUCKET_LABEL[bucket]}</Text>
              <Text
                style={[
                  styles.rowValue,
                  bucket === 'available' && styles.strong,
                ]}
              >
                {levels[bucket]}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>By warehouse</Text>
          {WAREHOUSES.map(w => {
            const here = stockOf(entries, designId, w.id);
            return (
              <View key={w.id} style={styles.row}>
                <Text style={styles.rowLabel}>{w.name}</Text>
                <Text style={styles.rowValue}>
                  {here.available} available
                  {here.reserved ? ` · ${here.reserved} reserved` : ''}
                </Text>
              </View>
            );
          })}
        </View>

        <LotsCard entries={entries} designId={designId} />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>History</Text>
          {history.length === 0 ? (
            <Text style={styles.empty}>No stock movements yet</Text>
          ) : (
            history.map(e => (
              <View key={e.id} style={styles.row}>
                <View style={styles.historyText}>
                  <Text style={styles.rowLabel}>
                    {KIND_LABEL[e.kind]} · {BUCKET_LABEL[e.bucket]}
                  </Text>
                  <Text style={styles.sub}>
                    {warehouseName(e.warehouseId)} · {formatDateTime(e.at)}
                    {e.note ? ` · ${e.note}` : ''}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.rowValue,
                    e.delta < 0 ? styles.out : styles.in,
                  ]}
                >
                  {e.delta > 0 ? `+${e.delta}` : e.delta}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
      {can('inventory.record') ? (
        <BottomButton
          label="RECORD MOVEMENT"
          onPress={() => navigation.navigate('Movement', { designId })}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  headRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  rowLabel: { fontSize: 14, color: colors.text },
  rowValue: { fontSize: 14, color: colors.muted },
  strong: { fontSize: 18, fontWeight: '800', color: colors.text },
  historyText: { flex: 1 },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  in: { color: colors.primary, fontWeight: '800' },
  out: { color: colors.error, fontWeight: '800' },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 8 },
});
