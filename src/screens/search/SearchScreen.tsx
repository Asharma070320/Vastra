import React, { useMemo, useState } from 'react';
import {
  Keyboard,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCatalog } from '../../catalog/store';
import Icon from '../../components/Icon';
import ScreenSheet from '../../components/ScreenSheet';
import { useInvoices } from '../../invoices/store';
import type { RootTabParamList } from '../../navigation/RootTabs';
import type { MoreStackParamList } from '../../navigation/types';
import { useOrders } from '../../orders/store';
import { useProduction } from '../../production/store';
import { usePurchases } from '../../purchase/store';
import { groupResults, MIN_QUERY, searchAll } from '../../search/search';
import type { SearchResult } from '../../search/search';
import { useSuppliers } from '../../suppliers/store';
import { colors } from '../../theme';
import { openResult } from './openResult';

type Props = NativeStackScreenProps<MoreStackParamList, 'Search'>;

export default function SearchScreen({ navigation }: Props) {
  const tabs = useNavigation<NavigationProp<RootTabParamList>>();
  const insets = useSafeAreaInsets();
  const { designs } = useCatalog();
  const { orders, customers } = useOrders();
  const { suppliers } = useSuppliers();
  const { purchases } = usePurchases();
  const { invoices } = useInvoices();
  const { jobs, karigars } = useProduction();
  const [query, setQuery] = useState('');

  const typed = query.trim().length;
  const sections = useMemo(
    () =>
      groupResults(
        searchAll(
          {
            designs,
            orders,
            customers,
            suppliers,
            purchases,
            invoices,
            jobs,
            karigars,
          },
          query,
        ),
      ).map(g => ({
        title: g.more > 0 ? `${g.label} · ${g.more} more` : g.label,
        data: g.items,
      })),
    [
      designs,
      orders,
      customers,
      suppliers,
      purchases,
      invoices,
      jobs,
      karigars,
      query,
    ],
  );

  const open = (item: SearchResult) => {
    Keyboard.dismiss();
    openResult(tabs, item.target);
  };

  const hint =
    typed < MIN_QUERY
      ? 'Search designs, orders, customers, invoices, job slips, karigars, purchases and suppliers.'
      : `Nothing found for "${query.trim()}".`;

  return (
    <ScreenSheet
      header={
        <View style={[styles.header, { paddingTop: insets.top }]}>
          <View style={styles.row}>
            <Pressable
              hitSlop={10}
              onPress={navigation.goBack}
              accessibilityRole="button"
              accessibilityLabel="Back"
            >
              <Icon name="back" size={24} color={colors.onPrimary} />
            </Pressable>
            <View style={styles.pill}>
              <TextInput
                autoFocus
                value={query}
                onChangeText={setQuery}
                placeholder="Search everything"
                placeholderTextColor={colors.onHeaderMuted}
                style={styles.input}
                returnKeyType="search"
              />
              {typed > 0 ? (
                <Pressable
                  hitSlop={10}
                  onPress={() => setQuery('')}
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                >
                  <Icon name="close" size={18} color={colors.onHeaderMuted} />
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>
      }
    >
      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        keyboardShouldPersistTaps="handled"
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <Text style={styles.section}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <Pressable style={styles.result} onPress={() => open(item)}>
            <View style={styles.text}>
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              {item.subtitle ? (
                <Text style={styles.subtitle} numberOfLines={1}>
                  {item.subtitle}
                </Text>
              ) : null}
            </View>
            <Icon name="chevron-right" size={20} color={colors.muted} />
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.empty}>{hint}</Text>}
        contentContainerStyle={styles.list}
      />
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.header },
  row: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 14,
  },
  pill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  input: { flex: 1, color: colors.onPrimary, fontSize: 16, padding: 0 },
  list: { paddingBottom: 24, flexGrow: 1 },
  section: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 6,
    fontSize: 12,
    fontWeight: '800',
    color: colors.muted,
    textTransform: 'uppercase',
  },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    minHeight: 58,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  text: { flex: 1, paddingVertical: 8 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 13, color: colors.muted, marginTop: 2 },
  empty: {
    textAlign: 'center',
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    margin: 32,
  },
});
