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
import type { OrdersStackParamList } from '../../navigation/types';
import { useOrders } from '../../orders/store';
import type { Order } from '../../orders/types';
import { inGroup, STATUS_GROUPS, StatusGroup } from '../../orders/workflow';
import { colors } from '../../theme';
import OrderCard from './OrderCard';

type Props = NativeStackScreenProps<OrdersStackParamList, 'OrdersList'>;

const orderSearchText = (o: Order) => [
  o.number,
  o.customerName,
  ...o.lines.map(line => line.name),
];

export default function OrdersListScreen({ navigation }: Props) {
  const { orders, ready } = useOrders();
  const { can } = useWorkspace();
  const [group, setGroup] = useState<StatusGroup>('all');
  const { query, setQuery, results } = useSearch(orders, orderSearchText);
  const shown = useMemo(
    () => results.filter(order => inGroup(order.status, group)),
    [results, group],
  );

  return (
    <ScreenSheet
      header={
        <AppBar title="Orders">
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search by order, customer or design"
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
        {STATUS_GROUPS.map(item => (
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
              {orders.length === 0 ? 'No orders yet' : 'No matching orders'}
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            onPress={() =>
              navigation.navigate('OrderDetail', { orderId: item.id })
            }
          />
        )}
      />

      {can('orders.create') ? (
        <Fab
          label="NEW ORDER"
          onPress={() => navigation.navigate('NewOrder')}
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
