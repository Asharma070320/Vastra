import React from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import { Card } from '../../components/FormBits';
import StatusBadge from '../../components/StatusBadge';
import type { MoreStackParamList } from '../../navigation/types';
import { orderTotals } from '../../orders/totals';
import { useOrders } from '../../orders/store';
import { STATUS_LABEL } from '../../orders/workflow';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';
import { STATUS_TONE } from '../orders/statusTone';

type Props = NativeStackScreenProps<MoreStackParamList, 'CustomerDetail'>;

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || '-'}</Text>
    </View>
  );
}

export default function CustomerDetailScreen({ navigation, route }: Props) {
  const { customers, orders } = useOrders();
  const customer = customers.find(c => c.id === route.params.customerId);
  const history = orders.filter(o => o.customerId === route.params.customerId);

  if (!customer) {
    return (
      <View style={styles.screen}>
        <AppBar title="Customer" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <AppBar title={customer.name} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Row label="Mobile" value={customer.phone} />
          <Row label="City" value={customer.city} />
          <Row label="GSTIN" value={customer.gstin} />
          <Row label="Address" value={customer.address} />
          {customer.phone ? (
            <View style={styles.actions}>
              <Pressable
                style={styles.action}
                onPress={() => Linking.openURL(`tel:${customer.phone}`)}
              >
                <Text style={styles.actionText}>CALL</Text>
              </Pressable>
              <Pressable
                style={styles.action}
                onPress={() =>
                  Linking.openURL(`https://wa.me/91${customer.phone}`)
                }
              >
                <Text style={styles.actionText}>WHATSAPP</Text>
              </Pressable>
            </View>
          ) : null}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.heading}>Orders ({history.length})</Text>
          {history.length === 0 ? (
            <Text style={styles.none}>No orders yet</Text>
          ) : (
            history.map(order => (
              <View key={order.id} style={styles.order}>
                <View style={styles.orderText}>
                  <Text style={styles.orderNumber}>{order.number}</Text>
                  <StatusBadge
                    label={STATUS_LABEL[order.status]}
                    tone={STATUS_TONE[order.status]}
                  />
                </View>
                <Text style={styles.orderTotal}>
                  {formatCompactRupees(
                    orderTotals(
                      order.lines,
                      order.discountPercent,
                      order.gstPercent,
                    ).total,
                  )}
                </Text>
              </View>
            ))
          )}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 12, padding: 16 },
  row: { marginBottom: 12 },
  label: { fontSize: 12, color: colors.muted },
  value: { marginTop: 2, fontSize: 15, color: colors.text, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  action: {
    flex: 1,
    height: 42,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  none: { marginTop: 8, color: colors.muted },
  order: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 10,
  },
  orderText: { flex: 1, gap: 4 },
  orderNumber: { fontSize: 14, fontWeight: '700', color: colors.text },
  orderTotal: { fontSize: 14, fontWeight: '800', color: colors.text },
});
