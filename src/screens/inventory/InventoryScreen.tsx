import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCatalog } from '../../catalog/store';
import type { Design } from '../../catalog/types';
import AppBar from '../../components/AppBar';
import Chip from '../../components/Chip';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import { useSearch } from '../../hooks/useSearch';
import { emptyLevels, isLowStock, stockByDesign } from '../../inventory/ledger';
import { useInventory } from '../../inventory/store';
import type { InventoryStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import StockRow from './StockRow';

type Props = NativeStackScreenProps<InventoryStackParamList, 'StockList'>;
type Filter = 'all' | 'low';

const designText = (d: Design) => [d.name, ...d.tags];

export default function InventoryScreen({ navigation }: Props) {
  const { designs } = useCatalog();
  const { entries } = useInventory();
  const [filter, setFilter] = useState<Filter>('all');
  const { query, setQuery, results } = useSearch(designs, designText);

  const levels = useMemo(() => stockByDesign(entries), [entries]);
  const levelsOf = (d: Design) => levels.get(d.id) ?? emptyLevels();
  const isLow = (d: Design) => isLowStock(levelsOf(d).available, d.minStock);

  const lowCount = useMemo(
    () =>
      designs.filter(d =>
        isLowStock((levels.get(d.id) ?? emptyLevels()).available, d.minStock),
      ).length,
    [designs, levels],
  );
  const shown = filter === 'low' ? results.filter(isLow) : results;

  return (
    <ScreenSheet
      header={
        <AppBar title="Inventory">
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search designs in stock"
          />
        </AppBar>
      }
    >
      <View style={styles.actions}>
        <Pressable
          style={styles.action}
          onPress={() => navigation.navigate('Counts')}
        >
          <Text style={styles.actionText}>STOCK COUNTS</Text>
        </Pressable>
        <Pressable
          style={styles.action}
          onPress={() => navigation.navigate('FindByCode')}
        >
          <Text style={styles.actionText}>FIND BY CODE</Text>
        </Pressable>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chips}
      >
        <Chip
          label="All"
          on={filter === 'all'}
          onPress={() => setFilter('all')}
        />
        <Chip
          label={`Low stock (${lowCount})`}
          on={filter === 'low'}
          onPress={() => setFilter('low')}
        />
      </ScrollView>
      <FlatList
        data={shown}
        keyExtractor={d => d.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {designs.length === 0
              ? 'Add designs in the Catalogue to track their stock'
              : 'No matching designs'}
          </Text>
        }
        renderItem={({ item }) => (
          <StockRow
            name={item.name}
            levels={levelsOf(item)}
            low={isLow(item)}
            onPress={() =>
              navigation.navigate('StockDetail', { designId: item.id })
            }
          />
        )}
      />
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  action: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: colors.primary,
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.6,
  },
  chipScroll: { flexGrow: 0 },
  chips: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  list: { padding: 16, paddingTop: 4, paddingBottom: 40, gap: 10 },
  empty: { textAlign: 'center', marginTop: 48, color: colors.muted },
});
