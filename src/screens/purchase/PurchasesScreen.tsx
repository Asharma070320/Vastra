import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import Chip from '../../components/Chip';
import Fab from '../../components/Fab';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import { useSearch } from '../../hooks/useSearch';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { MoreStackParamList } from '../../navigation/types';
import {
  inGroup,
  PURCHASE_GROUPS,
  PurchaseGroup,
} from '../../purchase/purchase';
import { usePurchases } from '../../purchase/store';
import type { PurchaseOrder } from '../../purchase/types';
import { colors } from '../../theme';
import PurchaseCard from './PurchaseCard';

type Props = NativeStackScreenProps<MoreStackParamList, 'Purchases'>;

const searchText = (o: PurchaseOrder) => [
  o.number,
  o.supplierName,
  ...o.lines.map(line => line.name),
];

export default function PurchasesScreen({ navigation }: Props) {
  const { purchases, ready } = usePurchases();
  const { can } = useWorkspace();
  const [group, setGroup] = useState<PurchaseGroup>('all');
  const { query, setQuery, results } = useSearch(purchases, searchText);
  const shown = useMemo(
    () => results.filter(order => inGroup(order.status, group)),
    [results, group],
  );

  return (
    <ScreenSheet
      header={
        <AppBar title="Purchase" onBack={() => navigation.goBack()}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search by order, supplier or item"
          />
        </AppBar>
      }
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chips}
      >
        {PURCHASE_GROUPS.map(item => (
          <Chip
            key={item.id}
            label={item.label}
            on={item.id === group}
            onPress={() => setGroup(item.id)}
          />
        ))}
      </ScrollView>

      <FlatList
        data={shown}
        keyExtractor={o => o.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          ready ? (
            <Text style={styles.empty}>
              {purchases.length === 0
                ? 'No purchase orders yet'
                : 'No matching orders'}
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <PurchaseCard
            order={item}
            onPress={() =>
              navigation.navigate('PurchaseDetail', { purchaseId: item.id })
            }
          />
        )}
      />

      {can('purchase.create') ? (
        <Fab
          label="NEW PURCHASE"
          onPress={() => navigation.navigate('NewPurchase')}
        />
      ) : null}
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  chipScroll: { flexGrow: 0 },
  chips: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  list: { padding: 16, paddingTop: 4, paddingBottom: 110, gap: 10 },
  empty: { textAlign: 'center', marginTop: 48, color: colors.muted },
});
