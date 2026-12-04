import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card, Field, NavRow } from '../../components/FormBits';
import Icon from '../../components/Icon';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import { stockOf } from '../../inventory/ledger';
import { useInventory } from '../../inventory/store';
import { WAREHOUSES } from '../../inventory/warehouses';
import type { MoreStackParamList } from '../../navigation/types';
import { useOrders } from '../../orders/store';
import {
  PackageErrors,
  packLines,
  validatePackage,
} from '../../packing/packing';
import { usePacking } from '../../packing/store';
import { colors } from '../../theme';
import { decimalOnly, digitsOnly } from '../../utils/input';

type Props = NativeStackScreenProps<MoreStackParamList, 'NewPackage'>;

export default function NewPackageScreen({ navigation, route }: Props) {
  const { orders } = useOrders();
  const { entries } = useInventory();
  const { packages, createPackage } = usePacking();
  const [orderId, setOrderId] = useState<string | undefined>();
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [weight, setWeight] = useState('');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [checked, setChecked] = useState(false);
  const [errors, setErrors] = useState<PackageErrors & { checked?: string }>(
    {},
  );

  const allowLeaving = useDiscardGuard(!!orderId, 'Discard package?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const order = orders.find(o => o.id === orderId) ?? null;
  const inStock = (designId: string) =>
    stockOf(entries, designId, WAREHOUSES[0].id).available;
  const lines = useMemo(
    () => (order ? packLines(order, packages, inStock) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [order, packages, entries],
  );

  // The order handed back by the picker; start with everything that can be packed.
  const pickedId = route.params?.orderId;
  useEffect(() => {
    if (pickedId) {
      setOrderId(pickedId);
      setErrors({});
    }
  }, [pickedId]);
  useEffect(() => {
    setQuantities(
      Object.fromEntries(
        lines.filter(l => l.max > 0).map(l => [l.designId, String(l.max)]),
      ),
    );
    // Only when a different order is chosen, not on every stock change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const numbers = Object.fromEntries(
    Object.entries(quantities).map(([id, text]) => [id, Number(text) || 0]),
  );

  const save = () => {
    const found: PackageErrors & { checked?: string } = validatePackage(
      order,
      numbers,
      lines,
      Number(weight),
    );
    if (order && !checked) {
      found.checked = 'Confirm the items were checked';
    }
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    const target = order!;
    saveAndLeave(() =>
      createPackage({
        orderId: target.id,
        orderNumber: target.number,
        customerName: target.customerName,
        items: lines
          .filter(l => numbers[l.designId] > 0)
          .map(l => ({
            designId: l.designId,
            name: l.name,
            qty: numbers[l.designId],
          })),
        weightKg: Number(weight),
        lengthCm: Number(length) || 0,
        widthCm: Number(width) || 0,
        heightCm: Number(height) || 0,
      }),
    );
  };

  return (
    <View style={styles.screen}>
      <AppBar title="New Package" onBack={() => navigation.goBack()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <NavRow
          title={order ? order.number : 'SELECT ORDER'}
          subtitle={order ? order.customerName : undefined}
          onPress={() => navigation.navigate('PickPackOrder')}
        />
        {errors.order ? <Text style={styles.error}>{errors.order}</Text> : null}

        {order ? (
          <Card>
            <Text style={styles.heading}>Items to pack</Text>
            {lines.map(line => (
              <View key={line.designId} style={styles.line}>
                <View style={styles.lineText}>
                  <Text style={styles.name}>{line.name}</Text>
                  <Text style={styles.meta}>
                    Ordered {line.ordered} · Packed {line.packed} · In stock{' '}
                    {inStock(line.designId)}
                  </Text>
                </View>
                <TextInput
                  value={quantities[line.designId] ?? ''}
                  onChangeText={text => {
                    setQuantities(c => ({
                      ...c,
                      [line.designId]: digitsOnly(text),
                    }));
                    setErrors(c => ({ ...c, items: undefined }));
                  }}
                  editable={line.max > 0}
                  placeholder={line.max > 0 ? `max ${line.max}` : '0'}
                  placeholderTextColor={colors.placeholder}
                  keyboardType="number-pad"
                  style={styles.qty}
                />
              </View>
            ))}
            {errors.items ? (
              <Text style={styles.error}>{errors.items}</Text>
            ) : null}
          </Card>
        ) : null}

        <Card>
          <Field
            label="Weight (kg)"
            required
            value={weight}
            onChangeText={text => {
              setWeight(decimalOnly(text));
              setErrors(c => ({ ...c, weight: undefined }));
            }}
            keyboardType="decimal-pad"
            error={errors.weight}
          />
          <View style={styles.dims}>
            <Field
              label="Length (cm)"
              flex
              value={length}
              onChangeText={text => setLength(decimalOnly(text))}
              keyboardType="decimal-pad"
            />
            <Field
              label="Width (cm)"
              flex
              value={width}
              onChangeText={text => setWidth(decimalOnly(text))}
              keyboardType="decimal-pad"
            />
            <Field
              label="Height (cm)"
              flex
              value={height}
              onChangeText={text => setHeight(decimalOnly(text))}
              keyboardType="decimal-pad"
            />
          </View>
        </Card>

        <Pressable
          style={styles.check}
          onPress={() => {
            setChecked(c => !c);
            setErrors(c => ({ ...c, checked: undefined }));
          }}
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
        >
          <View style={[styles.box, checked && styles.boxOn]}>
            {checked ? (
              <Icon name="check" size={16} color={colors.onPrimary} />
            ) : null}
          </View>
          <Text style={styles.checkText}>
            I checked every item against the packing list
          </Text>
        </Pressable>
        {errors.checked ? (
          <Text style={styles.error}>{errors.checked}</Text>
        ) : null}
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'CREATE PACKAGE'}
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingBottom: 32 },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
  lineText: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { marginTop: 2, fontSize: 12, color: colors.muted },
  qty: {
    width: 84,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    textAlign: 'center',
    fontSize: 16,
    color: colors.text,
  },
  dims: { flexDirection: 'row', gap: 12 },
  check: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    marginTop: 10,
    padding: 16,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.primary },
  checkText: { flex: 1, fontSize: 14, color: colors.text },
  error: { color: colors.error, fontSize: 12, marginTop: 6, marginLeft: 16 },
});
