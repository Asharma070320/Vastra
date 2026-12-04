import React from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import Fab from '../../components/Fab';
import StatusBadge, { Tone } from '../../components/StatusBadge';
import { useWorkspace } from '../../hooks/useWorkspace';
import {
  COUNT_STATUS_LABEL,
  countVariance,
  lineChanges,
} from '../../inventory/counts';
import { useInventory } from '../../inventory/store';
import type { CountStatus, StockCount } from '../../inventory/types';
import { warehouseName } from '../../inventory/warehouses';
import { formatDateTime } from '../../orders/dates';
import type { InventoryStackParamList } from '../../navigation/types';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<InventoryStackParamList, 'Counts'>;

const TONE: Record<CountStatus, Tone> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
};

const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export default function CountsScreen({ navigation }: Props) {
  const { counts, decideCount } = useInventory();
  const { can } = useWorkspace();

  const decide = (count: StockCount, approve: boolean) =>
    Alert.alert(
      approve ? 'Approve count?' : 'Reject count?',
      approve
        ? 'Stock will be corrected to the counted quantities.'
        : 'Stock will stay as it is.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: approve ? 'Approve' : 'Reject',
          style: approve ? 'default' : 'destructive',
          onPress: () => decideCount(count.id, approve),
        },
      ],
    );

  return (
    <View style={styles.screen}>
      <AppBar title="Stock counts" onBack={() => navigation.goBack()} />
      <FlatList
        data={counts}
        keyExtractor={c => c.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No stock counts yet</Text>
        }
        renderItem={({ item }) => {
          const diff = countVariance(item.lines);
          return (
            <View style={styles.card}>
              <View style={styles.top}>
                <Text style={styles.number}>{item.number}</Text>
                <StatusBadge
                  label={COUNT_STATUS_LABEL[item.status]}
                  tone={TONE[item.status]}
                />
              </View>
              <Text style={styles.sub}>
                {warehouseName(item.warehouseId)} ·{' '}
                {formatDateTime(item.createdAt)}
              </Text>
              <Text style={styles.sub}>
                {item.lines.length}{' '}
                {item.lines.length === 1 ? 'design' : 'designs'} counted ·{' '}
                {lineChanges(item.lines).length} differ
                {diff !== 0 ? ` (${signed(diff)} pieces)` : ''}
              </Text>
              {item.status === 'pending' && can('inventory.approve') ? (
                <View style={styles.buttons}>
                  <Pressable
                    style={styles.approve}
                    onPress={() => decide(item, true)}
                  >
                    <Text style={styles.approveText}>APPROVE</Text>
                  </Pressable>
                  <Pressable
                    style={styles.reject}
                    onPress={() => decide(item, false)}
                  >
                    <Text style={styles.rejectText}>REJECT</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          );
        }}
      />
      {can('inventory.count') ? (
        <Fab
          label="NEW COUNT"
          onPress={() => navigation.navigate('NewCount')}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  list: { padding: 16, paddingBottom: 110, gap: 10 },
  empty: { textAlign: 'center', marginTop: 48, color: colors.muted },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 4,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  number: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: { fontSize: 13, color: colors.muted },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 10 },
  approve: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  approveText: { color: colors.onPrimary, fontWeight: '800', fontSize: 12 },
  reject: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectText: { color: colors.error, fontWeight: '800', fontSize: 12 },
});
