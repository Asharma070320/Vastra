import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import AppBar from '../../components/AppBar';
import Fab from '../../components/Fab';
import Icon from '../../components/Icon';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import { useSearch } from '../../hooks/useSearch';
import { useOrders } from '../../orders/store';
import type { Customer } from '../../orders/types';
import { colors } from '../../theme';

type Props = {
  title: string;
  onBack: () => void;
  onSelect: (customer: Customer) => void;
  onAdd: () => void;
};

const searchText = (c: Customer) => [c.name, c.city, c.phone];

/** Searchable customer list. Used to browse customers and to pick one. */
export default function CustomerPicker({
  title,
  onBack,
  onSelect,
  onAdd,
}: Props) {
  const { customers, ready } = useOrders();
  const { query, setQuery, results } = useSearch(customers, searchText);

  return (
    <ScreenSheet
      header={
        <AppBar title={title} onBack={onBack}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name, city or phone"
          />
        </AppBar>
      }
    >
      <FlatList
        data={results}
        keyExtractor={c => c.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          ready ? (
            <Text style={styles.empty}>
              {query ? 'No matching customer' : 'No customers yet'}
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => onSelect(item)}>
            <View style={styles.text}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.sub}>
                {[item.city, item.phone].filter(Boolean).join(' · ') || '-'}
              </Text>
            </View>
            <Icon name="chevron-right" size={18} color={colors.muted} />
          </Pressable>
        )}
      />
      <Fab label="ADD CUSTOMER" onPress={onAdd} />
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 110, gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  text: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  sub: { marginTop: 3, fontSize: 13, color: colors.muted },
  empty: { textAlign: 'center', marginTop: 48, color: colors.muted },
});
