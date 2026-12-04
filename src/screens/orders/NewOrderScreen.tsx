import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card, Field, NavRow } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import type { OrdersStackParamList } from '../../navigation/types';
import {
  EMPTY_ORDER_FORM,
  OrderForm,
  OrderFormErrors,
  toNewOrder,
  validateOrder,
} from '../../orders/orderForm';
import { useOrders } from '../../orders/store';
import { useSettings } from '../../settings/store';
import { orderTotals } from '../../orders/totals';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';
import { decimalOnly } from '../../utils/input';
import LineRow from './newOrder/LineRow';

type Props = NativeStackScreenProps<OrdersStackParamList, 'NewOrder'>;

export default function NewOrderScreen({ navigation, route }: Props) {
  const { customers, createOrder } = useOrders();
  const { settings } = useSettings();
  const [form, setForm] = useState<OrderForm>(() => ({
    ...EMPTY_ORDER_FORM,
    gst: String(settings.defaultGst),
  }));
  const [errors, setErrors] = useState<OrderFormErrors>({});

  const dirty =
    form.customer !== null ||
    form.lines.length > 0 ||
    !!(form.discount || form.deliveryText || form.notes);
  const allowLeaving = useDiscardGuard(dirty, 'Discard order?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  // Values handed back by the customer and design pickers.
  const params = route.params;
  useEffect(() => {
    const customer = customers.find(c => c.id === params?.customerId);
    if (customer) {
      setForm(current => ({ ...current, customer }));
      setErrors(current => ({ ...current, customer: undefined }));
    }
  }, [params?.customerId, customers]);
  useEffect(() => {
    if (params?.lines) {
      const lines = params.lines;
      setForm(current => ({ ...current, lines }));
      setErrors(current => ({ ...current, lines: undefined }));
    }
  }, [params?.lines]);

  const set = <K extends keyof OrderForm>(key: K, value: OrderForm[K]) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, deliveryDate: undefined }));
  };

  const totals = useMemo(
    () =>
      orderTotals(
        form.lines,
        Number(form.discount) || 0,
        Number(form.gst) || 0,
      ),
    [form.lines, form.discount, form.gst],
  );

  const setRate = (designId: string, rate: number) =>
    set(
      'lines',
      form.lines.map(line =>
        line.designId === designId ? { ...line, rate } : line,
      ),
    );

  const save = () => {
    const today = new Date();
    const found = validateOrder(form, today);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() => createOrder(toNewOrder(form, today)));
  };

  return (
    <View style={styles.screen}>
      <AppBar title="New Order" onBack={() => navigation.goBack()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <NavRow
          title={form.customer ? form.customer.name : 'SELECT CUSTOMER*'}
          subtitle={form.customer?.city || undefined}
          onPress={() => navigation.navigate('PickCustomer')}
        />
        {errors.customer ? (
          <Text style={styles.error}>{errors.customer}</Text>
        ) : null}

        <Card>
          <Text style={styles.heading}>Designs</Text>
          {form.lines.map(line => (
            <LineRow
              key={line.designId}
              line={line}
              onChangeRate={rate => setRate(line.designId, rate)}
              onRemove={() =>
                set(
                  'lines',
                  form.lines.filter(l => l.designId !== line.designId),
                )
              }
            />
          ))}
          <Pressable
            style={styles.add}
            onPress={() =>
              navigation.navigate('PickDesigns', { lines: form.lines })
            }
          >
            <Text style={styles.addText}>
              {form.lines.length === 0 ? '+ ADD DESIGNS' : 'EDIT DESIGNS'}
            </Text>
          </Pressable>
          {errors.lines ? (
            <Text style={styles.error}>{errors.lines}</Text>
          ) : null}
        </Card>

        <Card>
          <View style={styles.pair}>
            <Field
              flex
              label="Discount %"
              value={form.discount}
              onChangeText={text => set('discount', decimalOnly(text))}
              keyboardType="decimal-pad"
            />
            <Field
              flex
              label="GST %"
              value={form.gst}
              onChangeText={text => set('gst', decimalOnly(text))}
              keyboardType="decimal-pad"
            />
          </View>
          <Field
            label="Delivery date (DD/MM/YYYY)"
            value={form.deliveryText}
            onChangeText={text => set('deliveryText', text)}
            keyboardType="numbers-and-punctuation"
            error={errors.deliveryDate}
          />
          <Field
            label="Notes"
            value={form.notes}
            onChangeText={text => set('notes', text)}
            multiline
          />
        </Card>

        <Card>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total (incl. GST)</Text>
            <Text style={styles.total}>
              {formatCompactRupees(totals.total)}
            </Text>
          </View>
        </Card>
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'CREATE ORDER'}
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingBottom: 24 },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  error: {
    color: colors.error,
    fontSize: 12,
    marginHorizontal: 16,
    marginTop: 6,
  },
  add: {
    marginTop: 14,
    height: 42,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  pair: { flexDirection: 'row', gap: 16 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: { fontSize: 15, color: colors.muted },
  total: { fontSize: 22, fontWeight: '800', color: colors.text },
});
