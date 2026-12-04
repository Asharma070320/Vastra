import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSearch } from '../hooks/useSearch';
import { colors } from '../theme';
import AppBar from './AppBar';
import AppBarAction from './AppBarAction';
import Fab from './Fab';
import Icon from './Icon';
import ScreenSheet from './ScreenSheet';
import SearchPill from './SearchPill';

export type PersonItem = { id: string; name: string; sub: string };

type Props = {
  title: string;
  onBack: () => void;
  items: PersonItem[];
  ready: boolean;
  /** Singular, lower case: "customer", "karigar". */
  noun: string;
  searchPlaceholder: string;
  onSelect: (id: string) => void;
  /** Leave out when this user may not add people. */
  onAdd?: () => void;
  /** A text button on the right of the title bar. */
  headerAction?: { label: string; onPress: () => void };
};

const itemText = (item: PersonItem) => [item.name, item.sub];

/** Searchable list of people with an add button; to browse or to pick from. */
export default function PersonList({
  title,
  onBack,
  items,
  ready,
  noun,
  searchPlaceholder,
  onSelect,
  onAdd,
  headerAction,
}: Props) {
  const { query, setQuery, results } = useSearch(items, itemText);

  return (
    <ScreenSheet
      header={
        <AppBar
          title={title}
          onBack={onBack}
          right={
            headerAction ? (
              <AppBarAction
                label={headerAction.label}
                onPress={headerAction.onPress}
              />
            ) : undefined
          }
        >
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder={searchPlaceholder}
          />
        </AppBar>
      }
    >
      <FlatList
        data={results}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          ready ? (
            <Text style={styles.empty}>
              {query ? `No matching ${noun}` : `No ${noun}s yet`}
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => onSelect(item.id)}>
            <View style={styles.text}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.sub}>{item.sub || '-'}</Text>
            </View>
            <Icon name="chevron-right" size={18} color={colors.muted} />
          </Pressable>
        )}
      />
      {onAdd ? (
        <Fab label={`ADD ${noun.toUpperCase()}`} onPress={onAdd} />
      ) : null}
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
