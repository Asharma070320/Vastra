import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card, Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import { stockOf } from '../../inventory/ledger';
import { useInventory } from '../../inventory/store';
import { WAREHOUSES } from '../../inventory/warehouses';
import type { MoreStackParamList } from '../../navigation/types';
import {
  challanNumber,
  DispatchErrors,
  stockShortfall,
  validateDispatch,
} from '../../packing/packing';
import { usePacking } from '../../packing/store';
import type { NewDispatch } from '../../packing/types';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'DispatchPackage'>;

const EMPTY: NewDispatch = { transporter: '', vehicle: '', tracking: '' };

export default function DispatchPackageScreen({ navigation, route }: Props) {
  const { packages, dispatchPackage } = usePacking();
  const { entries } = useInventory();
  const pkg = packages.find(p => p.id === route.params.packageId);
  const [form, setForm] = useState<NewDispatch>(EMPTY);
  const [errors, setErrors] = useState<DispatchErrors>({});
  const [shortfall, setShortfall] = useState('');

  const allowLeaving = useDiscardGuard(
    Object.values(form).some(Boolean),
    'Discard dispatch?',
  );
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  if (!pkg) {
    return (
      <View style={styles.screen}>
        <AppBar title="Dispatch" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const set = (key: keyof NewDispatch) => (value: string) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors({});
    setShortfall('');
  };

  const save = () => {
    const found = validateDispatch(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    const short = stockShortfall(
      pkg,
      id => stockOf(entries, id, WAREHOUSES[0].id).available,
    );
    if (short) {
      setShortfall(short);
      return;
    }
    saveAndLeave(() =>
      dispatchPackage(pkg.id, {
        transporter: form.transporter.trim(),
        vehicle: form.vehicle.trim(),
        tracking: form.tracking.trim(),
      }),
    );
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={`Dispatch · ${pkg.number}`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Card style={styles.card}>
          <Text style={styles.heading}>Challan {challanNumber(pkg)}</Text>
          <Text style={styles.meta}>
            {pkg.orderNumber} · {pkg.customerName}
          </Text>
          {pkg.items.map(item => (
            <View key={item.designId} style={styles.row}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.name}>× {item.qty}</Text>
            </View>
          ))}
          <Text style={styles.meta}>{pkg.weightKg} kg</Text>
        </Card>

        <Card style={styles.card}>
          <Field
            label="Transporter"
            required
            value={form.transporter}
            onChangeText={set('transporter')}
            error={errors.transporter}
          />
          <Field
            label="Vehicle number"
            value={form.vehicle}
            onChangeText={text => set('vehicle')(text.toUpperCase())}
            autoCapitalize="characters"
          />
          <Field
            label="Tracking / LR number"
            value={form.tracking}
            onChangeText={set('tracking')}
          />
        </Card>
        {shortfall ? <Text style={styles.error}>{shortfall}</Text> : null}
        <Text style={styles.note}>
          Stock is reduced and the order updated when you dispatch.
        </Text>
      </ScrollView>
      <BottomButton
        label={saving ? 'DISPATCHING...' : 'DISPATCH'}
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16 },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  meta: { marginTop: 6, fontSize: 13, color: colors.muted },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  error: { color: colors.error, fontSize: 13 },
  note: { fontSize: 12, color: colors.muted },
});
