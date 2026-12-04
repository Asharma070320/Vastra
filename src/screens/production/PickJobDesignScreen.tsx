import React from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCatalog } from '../../catalog/store';
import type { Design } from '../../catalog/types';
import AppBar from '../../components/AppBar';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import { useSearch } from '../../hooks/useSearch';
import type { MoreStackParamList } from '../../navigation/types';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'PickJobDesign'>;

const designText = (d: Design) => [d.name, ...d.tags];

/** Choose the design to make and hand it back to the new job. */
export default function PickJobDesignScreen({ navigation }: Props) {
  const { designs } = useCatalog();
  const { query, setQuery, results } = useSearch(designs, designText);

  return (
    <ScreenSheet
      header={
        <AppBar title="Select design" onBack={() => navigation.goBack()}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name or tag"
          />
        </AppBar>
      }
    >
      <FlatList
        data={results}
        keyExtractor={d => d.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {designs.length === 0
              ? 'Add designs in the Catalogue first'
              : 'No matching design'}
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => navigation.popTo('NewJob', { designId: item.id })}
          >
            <Text style={styles.name}>{item.name}</Text>
          </Pressable>
        )}
      />
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 8 },
  row: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  empty: { textAlign: 'center', marginTop: 48, color: colors.muted },
});
