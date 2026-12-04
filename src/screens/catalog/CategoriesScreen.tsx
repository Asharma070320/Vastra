import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ruleLabel, ruleValue } from '../../catalog/pricing';
import { useCatalog } from '../../catalog/store';
import type {
  CustomerCategory,
  NewCustomerCategory,
} from '../../catalog/types';
import AppBar from '../../components/AppBar';
import Icon from '../../components/Icon';
import { useSearch } from '../../hooks/useSearch';
import { useSelection } from '../../hooks/useSelection';
import type { CatalogStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import AddCategoryDialog from './AddCategoryDialog';

type Props = NativeStackScreenProps<CatalogStackParamList, 'Categories'>;

const categorySearchText = (c: CustomerCategory) => [c.name];

export default function CategoriesScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { categories, addCategory } = useCatalog();
  const { selected, toggle, isSelected, hasSelection } = useSelection(
    route.params.selectedIds,
  );
  const {
    query,
    setQuery,
    results: shown,
  } = useSearch(categories, categorySearchText);
  const [dialog, setDialog] = useState(false);

  const done = () => navigation.popTo('AddDesign', { categoryIds: selected });

  const save = async (c: NewCustomerCategory) => {
    await addCategory(c);
    setDialog(false);
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title="Customer Category Type"
        closeIcon
        onBack={() => navigation.goBack()}
      >
        <View style={styles.searchWrap}>
          <View style={styles.search}>
            <Icon name="search" size={20} color={colors.muted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search Category"
              placeholderTextColor={colors.muted}
              style={styles.searchInput}
            />
          </View>
        </View>
      </AppBar>

      {categories.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyCircle}>
            <View style={styles.emptyBox} />
          </View>
          <Text style={styles.emptyText}>No category type data found</Text>
          <Pressable style={styles.emptyBtn} onPress={() => setDialog(true)}>
            <Text style={styles.emptyBtnText}>ADD CATEGORY TYPE</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <FlatList
            data={shown}
            keyExtractor={c => c.id}
            ListEmptyComponent={
              <Text style={styles.noMatch}>No matching category type</Text>
            }
            renderItem={({ item }) => {
              const on = isSelected(item.id);
              return (
                <Pressable
                  style={[styles.row, on && styles.rowOn]}
                  onPress={() => toggle(item.id)}
                >
                  <View style={styles.rowText}>
                    <Text style={styles.rowName}>{item.name}</Text>
                    <Text style={styles.rowSub}>
                      {ruleLabel(item)} :{' '}
                      <Text style={styles.rowVal}>{ruleValue(item)}</Text>
                    </Text>
                  </View>
                  {on ? (
                    <Icon name="check" size={22} color={colors.primary} />
                  ) : null}
                </Pressable>
              );
            }}
          />

          <View style={[styles.bar, { paddingBottom: insets.bottom }]}>
            <Pressable
              style={[styles.barBtn, styles.barAdd]}
              onPress={() => setDialog(true)}
            >
              <Text style={styles.barText}>ADD CATEGORY TYPE</Text>
            </Pressable>
            {hasSelection ? (
              <Pressable style={[styles.barBtn, styles.barDone]} onPress={done}>
                <Text style={styles.barText}>DONE</Text>
              </Pressable>
            ) : null}
          </View>
        </>
      )}

      <AddCategoryDialog
        visible={dialog}
        existingNames={categories.map(c => c.name)}
        onCancel={() => setDialog(false)}
        onSave={save}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  searchWrap: { paddingHorizontal: 12, paddingBottom: 12 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 4,
    height: 46,
    paddingHorizontal: 12,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 16, color: colors.text, padding: 0 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyCircle: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: {
    width: 40,
    height: 30,
    backgroundColor: colors.placeholder,
    borderRadius: 2,
  },
  emptyText: { marginTop: 24, fontSize: 14, color: colors.text },
  emptyBtn: {
    marginTop: 26,
    backgroundColor: colors.primary,
    paddingHorizontal: 22,
    height: 40,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBtnText: {
    color: colors.onPrimary,
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  noMatch: { textAlign: 'center', color: colors.muted, marginTop: 40 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: { flex: 1 },
  rowOn: { backgroundColor: colors.primaryLight },
  rowName: { fontSize: 15, color: colors.text, fontWeight: '600' },
  rowSub: { fontSize: 12, color: colors.muted, marginTop: 3 },
  rowVal: { color: colors.text, fontWeight: '800' },
  bar: { flexDirection: 'row', backgroundColor: colors.primaryDark },
  barBtn: { height: 52, alignItems: 'center', justifyContent: 'center' },
  barAdd: { flex: 1, backgroundColor: colors.primaryDark },
  barDone: { flex: 1.2, backgroundColor: colors.primary },
  barText: {
    color: colors.onPrimary,
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 0.5,
  },
});
