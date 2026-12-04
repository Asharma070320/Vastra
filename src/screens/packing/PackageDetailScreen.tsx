import React from 'react';
import {
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card } from '../../components/FormBits';
import StatusBadge from '../../components/StatusBadge';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { MoreStackParamList } from '../../navigation/types';
import { formatDateTime } from '../../orders/dates';
import {
  challanNumber,
  challanText,
  STATUS_LABEL,
} from '../../packing/packing';
import { usePacking } from '../../packing/store';
import { colors } from '../../theme';
import { PACKAGE_TONE } from './packageTone';

type Props = NativeStackScreenProps<MoreStackParamList, 'PackageDetail'>;

export default function PackageDetailScreen({ navigation, route }: Props) {
  const { packages } = usePacking();
  const { can } = useWorkspace();
  const pkg = packages.find(p => p.id === route.params.packageId);

  if (!pkg) {
    return (
      <View style={styles.screen}>
        <AppBar title="Package" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const size = [pkg.lengthCm, pkg.widthCm, pkg.heightCm];
  const hasSize = size.every(n => n > 0);
  const mayDispatch = can('packing.dispatch');

  return (
    <View style={styles.screen}>
      <AppBar title={pkg.number} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={[styles.card, styles.label]}>
          <Text style={styles.labelCaption}>PACKAGE LABEL</Text>
          <Text style={styles.code}>{pkg.number}</Text>
          <Text style={styles.labelMeta}>
            {pkg.orderNumber} · {pkg.customerName}
          </Text>
          <Text style={styles.labelHint}>
            Scan or type this code in the search box to check the contents.
          </Text>
          <StatusBadge
            label={STATUS_LABEL[pkg.status]}
            tone={PACKAGE_TONE[pkg.status]}
          />
        </Card>

        <Card style={styles.card}>
          <Text style={styles.heading}>Contents</Text>
          {pkg.items.map(item => (
            <View key={item.designId} style={styles.row}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.qty}>× {item.qty}</Text>
            </View>
          ))}
          <Text style={styles.meta}>
            {pkg.weightKg} kg
            {hasSize ? ` · ${size.join(' × ')} cm` : ''}
          </Text>
        </Card>

        {pkg.dispatch ? (
          <Card style={styles.card}>
            <Text style={styles.heading}>Dispatch</Text>
            <Text style={styles.body}>{pkg.dispatch.transporter}</Text>
            {pkg.dispatch.vehicle ? (
              <Text style={styles.meta}>Vehicle {pkg.dispatch.vehicle}</Text>
            ) : null}
            {pkg.dispatch.tracking ? (
              <Text style={styles.meta}>Tracking {pkg.dispatch.tracking}</Text>
            ) : null}
            <Text style={styles.meta}>{formatDateTime(pkg.dispatch.at)}</Text>
            <Pressable
              style={styles.outline}
              onPress={() => Share.share({ message: challanText(pkg) })}
            >
              <Text style={styles.outlineText}>
                SHARE CHALLAN {challanNumber(pkg)}
              </Text>
            </Pressable>
          </Card>
        ) : null}

        {pkg.delivery ? (
          <Card style={styles.card}>
            <Text style={styles.heading}>Proof of delivery</Text>
            <Text style={styles.body}>Received by {pkg.delivery.receiver}</Text>
            {pkg.delivery.note ? (
              <Text style={styles.meta}>{pkg.delivery.note}</Text>
            ) : null}
            <Text style={styles.meta}>{formatDateTime(pkg.delivery.at)}</Text>
          </Card>
        ) : null}
      </ScrollView>

      {pkg.status === 'packed' && mayDispatch ? (
        <BottomButton
          label="DISPATCH"
          onPress={() =>
            navigation.navigate('DispatchPackage', { packageId: pkg.id })
          }
        />
      ) : null}
      {pkg.status === 'dispatched' && mayDispatch ? (
        <BottomButton
          label="CONFIRM DELIVERY"
          onPress={() =>
            navigation.navigate('ConfirmDelivery', { packageId: pkg.id })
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
  label: { alignItems: 'center', gap: 6 },
  labelCaption: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: colors.muted,
  },
  code: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 2,
    color: colors.text,
    fontFamily: 'monospace',
  },
  labelMeta: { fontSize: 14, color: colors.muted },
  labelHint: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
    marginBottom: 4,
  },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  qty: { fontSize: 15, fontWeight: '800', color: colors.text },
  body: { marginTop: 8, fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { marginTop: 6, fontSize: 13, color: colors.muted },
  outline: {
    marginTop: 14,
    height: 42,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
});
