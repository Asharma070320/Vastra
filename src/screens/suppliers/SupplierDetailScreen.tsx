import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import AppBarAction from '../../components/AppBarAction';
import ContactCard from '../../components/ContactCard';
import { Card } from '../../components/FormBits';
import type { MoreStackParamList } from '../../navigation/types';
import { supplierSummary, STATUS_LABEL } from '../../purchase/purchase';
import { usePurchases } from '../../purchase/store';
import StatusBadge from '../../components/StatusBadge';
import { PURCHASE_TONE } from '../purchase/purchaseTone';
import { formatCompactRupees } from '../../utils/format';
import { useSuppliers } from '../../suppliers/store';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'SupplierDetail'>;

export default function SupplierDetailScreen({ navigation, route }: Props) {
  const { suppliers } = useSuppliers();
  const { purchases } = usePurchases();
  const supplier = suppliers.find(s => s.id === route.params.supplierId);
  const summary = supplierSummary(purchases, route.params.supplierId);

  if (!supplier) {
    return (
      <View style={styles.screen}>
        <AppBar title="Supplier" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <AppBar
        title={supplier.name}
        onBack={() => navigation.goBack()}
        right={
          <AppBarAction
            label="EDIT"
            onPress={() =>
              navigation.navigate('AddSupplier', { supplierId: supplier.id })
            }
          />
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <ContactCard contact={supplier} />
        <Card style={styles.card}>
          <Text style={styles.heading}>
            Purchases ({summary.orders.length})
          </Text>
          {summary.orders.length === 0 ? (
            <Text style={styles.none}>No purchases yet</Text>
          ) : (
            <>
              <Text style={styles.none}>
                Received so far: {formatCompactRupees(summary.receivedValue)}
              </Text>
              {summary.orders.map(order => (
                <Pressable
                  key={order.id}
                  style={styles.order}
                  onPress={() =>
                    navigation.navigate('PurchaseDetail', {
                      purchaseId: order.id,
                    })
                  }
                >
                  <Text style={styles.orderNumber}>{order.number}</Text>
                  <StatusBadge
                    label={STATUS_LABEL[order.status]}
                    tone={PURCHASE_TONE[order.status]}
                  />
                </Pressable>
              ))}
            </>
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
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  none: { marginTop: 8, color: colors.muted },
  order: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  orderNumber: { fontSize: 14, fontWeight: '700', color: colors.text },
});
