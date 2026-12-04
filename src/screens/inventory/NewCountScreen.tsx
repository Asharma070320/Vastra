import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCatalog } from '../../catalog/store';
import type { Design } from '../../catalog/types';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import Chip from '../../components/Chip';
import SearchPill from '../../components/SearchPill';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import { useSearch } from '../../hooks/useSearch';
import { variance } from '../../inventory/counts';
import { stockOf } from '../../inventory/ledger';
import { useInventory } from '../../inventory/store';
import type { CountLine } from '../../inventory/types';
import { WAREHOUSES } from '../../inventory/warehouses';
import type { InventoryStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import { digitsOnly } from '../../utils/input';

type Props = NativeStackScreenProps<InventoryStackParamList, 'NewCount'>;

const designText = (d: Design) => [d.name];

export default function NewCountScreen({ navigation }: Props) {
  const { designs } = useCatalog();
  const { entries, submitCount } = useInventory();
  const [warehouseId, setWarehouseId] = useState(WAREHOUSES[0].id);
  /** Counted quantity per design, as typed; missing means not counted. */
  const [counted, setCounted] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const { query, setQuery, results } = useSearch(designs, designText);

  const allowLeaving = useDiscardGuard(
    Object.keys(counted).length > 0,
    'Discard count?',
  );
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const systemOf = useMemo(
    () => (designId: string) =>
      stockOf(entries, designId, warehouseId).available,
    [entries, warehouseId],
  );

  const setQty = (designId: string, text: string) => {
    setError('');
    setCounted(current => {
      const next = { ...current };
      if (text === '') {
        delete next[designId];
      } else {
        next[designId] = digitsOnly(text);
      }
      return next;
    });
  };

  const submit = () => {
    const lines: CountLine[] = designs
      .filter(d => counted[d.id] !== undefined)
      .map(d => ({
        designId: d.id,
        name: d.name,
        system: systemOf(d.id),
        counted: Number(counted[d.id]),
      }));
    if (lines.length === 0) {
      setError('Enter the counted quantity for at least one design');
      return;
    }
    saveAndLeave(() => submitCount({ warehouseId, lines }));
  };

  return (
    <View style={styles.screen}>
      <AppBar title="New stock count" onBack={() => navigation.goBack()}>
        <SearchPill
          value={query}
          onChangeText={setQuery}
          placeholder="Search designs"
        />
      </AppBar>
      <View style={styles.chips}>
        {WAREHOUSES.map(w => (
          <Chip
            key={w.id}
            label={w.name}
            on={w.id === warehouseId}
            onPress={() => setWarehouseId(w.id)}
          />
        ))}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={results}
        keyExtractor={d => d.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No designs to count</Text>
        }
        renderItem={({ item }) => {
          const system = systemOf(item.id);
          const text = counted[item.id];
          const diff =
            text === undefined
              ? null
              : variance({
                  designId: item.id,
                  name: item.name,
                  system,
                  counted: Number(text),
                });
          return (
            <View style={styles.row}>
              <View style={styles.rowText}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.sub}>
                  In system: {system}
                  {diff !== null && diff !== 0
                    ? `  ·  ${diff > 0 ? '+' : ''}${diff}`
                    : ''}
                </Text>
              </View>
              <TextInput
                value={text ?? ''}
                onChangeText={t => setQty(item.id, t)}
                placeholder="Counted"
                placeholderTextColor={colors.placeholder}
                keyboardType="number-pad"
                style={styles.input}
              />
            </View>
          );
        }}
      />
      <BottomButton
        label={saving ? 'SUBMITTING...' : 'SUBMIT FOR APPROVAL'}
        onPress={submit}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  chips: { flexDirection: 'row', gap: 8, padding: 16, paddingBottom: 8 },
  error: { color: colors.error, fontSize: 13, paddingHorizontal: 16 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  empty: { textAlign: 'center', marginTop: 40, color: colors.muted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  sub: { marginTop: 2, fontSize: 12, color: colors.muted },
  input: {
    width: 92,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    textAlign: 'center',
    fontSize: 16,
    color: colors.text,
  },
});
