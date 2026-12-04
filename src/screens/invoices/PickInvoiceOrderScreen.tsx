import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import { useSearch } from '../../hooks/useSearch';
import { invoiceableOrders } from '../../invoices/invoices';
import { useInvoices } from '../../invoices/store';
import type { MoreStackParamList } from '../../navigation/types';
import { useOrders } from '../../orders/store';
import type { Order } from '../../orders/types';
import { usePacking } from '../../packing/store';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'PickInvoiceOrder'>;

const orderText = (o: Order) => [o.number, o.customerName];

/** Orders with dispatched pieces that have not been billed yet. */
export default function PickInvoiceOrderScreen({ navigation }: Props) {
  const { orders } = useOrders();
  const { packages } = usePacking();
  const { invoices } = useInvoices();
  const open = useMemo(
    () => invoiceableOrders(orders, packages, invoices),
    [orders, packages, invoices],
  );
  const { query, setQuery, results } = useSearch(open, orderText);

  return (
    <ScreenSheet
      header={
        <AppBar title="Select order" onBack={() => navigation.goBack()}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search by order or customer"
          />
        </AppBar>
      }
    >
      <FlatList
        data={results}
        keyExtractor={o => o.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No dispatched orders waiting to be billed
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => navigation.popTo('NewInvoice', { orderId: item.id })}
          >
            <Text style={styles.name}>{item.number}</Text>
            <Text style={styles.sub}>{item.customerName}</Text>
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
  sub: { marginTop: 3, fontSize: 13, color: colors.muted },
  empty: { textAlign: 'center', marginTop: 48, color: colors.muted },
});
