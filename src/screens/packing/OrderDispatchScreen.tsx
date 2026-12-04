import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card } from '../../components/FormBits';
import StatusBadge from '../../components/StatusBadge';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { MoreStackParamList } from '../../navigation/types';
import { useOrders } from '../../orders/store';
import {
  dispatchLines,
  dispatchStage,
  STAGE_LABEL,
} from '../../packing/dispatch';
import { usePacking } from '../../packing/store';
import { colors } from '../../theme';
import PackageCard from './PackageCard';
import { STAGE_TONE } from './dispatchTone';

type Props = NativeStackScreenProps<MoreStackParamList, 'OrderDispatch'>;

/** One order's dispatch progress, line by line, with its packages. */
export default function OrderDispatchScreen({ navigation, route }: Props) {
  const { orders } = useOrders();
  const { packages } = usePacking();
  const { can } = useWorkspace();
  const order = orders.find(o => o.id === route.params.orderId);

  if (!order) {
    return (
      <View style={styles.screen}>
        <AppBar title="Dispatch" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const stage = dispatchStage(order, packages);
  const lines = dispatchLines(order, packages);
  const mine = packages.filter(p => p.orderId === order.id);
  const unpacked = lines.some(line => line.packed < line.ordered);

  return (
    <View style={styles.screen}>
      <AppBar title={order.number} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Text style={styles.customer}>{order.customerName}</Text>
          {order.deliveryDate ? (
            <Text style={styles.meta}>Due {order.deliveryDate}</Text>
          ) : null}
          <View style={styles.badge}>
            <StatusBadge label={STAGE_LABEL[stage]} tone={STAGE_TONE[stage]} />
          </View>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.heading}>Progress</Text>
          {lines.map(line => (
            <View key={line.designId} style={styles.line}>
              <Text style={styles.name}>{line.name}</Text>
              <Text style={styles.figures}>
                Ordered {line.ordered} · Packed {line.packed} · Sent{' '}
                {line.dispatched} · Delivered {line.delivered}
              </Text>
            </View>
          ))}
        </Card>

        <Text style={styles.heading}>Packages</Text>
        {mine.length === 0 ? (
          <Text style={styles.empty}>Nothing packed for this order yet</Text>
        ) : (
          mine.map(pkg => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              onPress={() =>
                navigation.navigate('PackageDetail', { packageId: pkg.id })
              }
            />
          ))
        )}
      </ScrollView>

      {unpacked && can('packing.create') ? (
        <BottomButton
          label="PACK THIS ORDER"
          onPress={() =>
            navigation.navigate('NewPackage', { orderId: order.id })
          }
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16 },
  customer: { fontSize: 18, fontWeight: '800', color: colors.text },
  meta: { marginTop: 4, fontSize: 13, color: colors.muted },
  badge: { marginTop: 10 },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  line: { marginTop: 12 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  figures: { marginTop: 3, fontSize: 13, color: colors.muted },
  empty: { color: colors.muted },
});
