import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import Chip from '../../components/Chip';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import { useSearch } from '../../hooks/useSearch';
import type { MoreStackParamList } from '../../navigation/types';
import { useOrders } from '../../orders/store';
import {
  DISPATCH_GROUPS,
  dispatchBoard,
  stageCounts,
} from '../../packing/dispatch';
import type { DispatchGroup } from '../../packing/dispatch';
import { usePacking } from '../../packing/store';
import { colors } from '../../theme';
import DispatchOrderCard from './DispatchOrderCard';

type Props = NativeStackScreenProps<MoreStackParamList, 'Dispatch'>;

type Entry = ReturnType<typeof dispatchBoard>[number];

const entryText = ({ order }: Entry) => [order.number, order.customerName];

/** Orders on their way out: what to pack, send, and what is on the road. */
export default function DispatchScreen({ navigation, route }: Props) {
  const { orders } = useOrders();
  const { packages, ready } = usePacking();
  const [group, setGroup] = useState<DispatchGroup>(
    route.params?.group ?? 'all',
  );
  const board = useMemo(
    () => dispatchBoard(orders, packages),
    [orders, packages],
  );
  const counts = useMemo(() => stageCounts(board), [board]);
  const { query, setQuery, results } = useSearch(board, entryText);
  const shown = useMemo(
    () => (group === 'all' ? results : results.filter(e => e.stage === group)),
    [results, group],
  );

  return (
    <ScreenSheet
      header={
        <AppBar title="Dispatch" onBack={() => navigation.goBack()}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search order or customer"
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
        {DISPATCH_GROUPS.map(item => (
          <Chip
            key={item.id}
            label={`${item.label} (${counts[item.id]})`}
            on={item.id === group}
            onPress={() => setGroup(item.id)}
          />
        ))}
      </ScrollView>
      <FlatList
        data={shown}
        keyExtractor={e => e.order.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          ready ? (
            <Text style={styles.empty}>
              {board.length === 0
                ? 'No approved orders to dispatch yet'
                : 'No matching orders'}
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <DispatchOrderCard
            order={item.order}
            stage={item.stage}
            packages={packages}
            onPress={() =>
              navigation.navigate('OrderDispatch', { orderId: item.order.id })
            }
          />
        )}
      />
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  chipScroll: { flexGrow: 0 },
  chips: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  list: { padding: 16, paddingTop: 4, paddingBottom: 32, gap: 10 },
  empty: { textAlign: 'center', marginTop: 48, color: colors.muted },
});
