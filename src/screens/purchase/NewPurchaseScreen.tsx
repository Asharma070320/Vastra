import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card, Field, NavRow } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import type { MoreStackParamList } from '../../navigation/types';
import { lineAmount } from '../../orders/totals';
import { purchaseTotals } from '../../purchase/purchase';
import {
  EMPTY_PURCHASE_FORM,
  PurchaseForm,
  PurchaseFormErrors,
  toLine,
  toNewPurchase,
  validateItem,
  validatePurchase,
} from '../../purchase/purchaseForm';
import { usePurchases } from '../../purchase/store';
import { useSettings } from '../../settings/store';
import { useSuppliers } from '../../suppliers/store';
import { colors } from '../../theme';
import { formatCompactRupees, formatRupees } from '../../utils/format';
import { decimalOnly } from '../../utils/input';

type Props = NativeStackScreenProps<MoreStackParamList, 'NewPurchase'>;

export default function NewPurchaseScreen({ navigation, route }: Props) {
  const { suppliers } = useSuppliers();
  const { createPurchase } = usePurchases();
  const { settings } = useSettings();
  const [form, setForm] = useState<PurchaseForm>(() => ({
    ...EMPTY_PURCHASE_FORM,
    gst: String(settings.defaultGst),
  }));
  const [errors, setErrors] = useState<PurchaseFormErrors>({});
  const [item, setItem] = useState({ name: '', qty: '', rate: '' });
  const [itemError, setItemError] = useState<string | null>(null);

  const dirty =
    form.supplier !== null ||
    form.lines.length > 0 ||
    !!(form.expectedText || form.notes || item.name);
  const allowLeaving = useDiscardGuard(dirty, 'Discard purchase order?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  // The supplier handed back by the picker.
  const supplierId = route.params?.supplierId;
  useEffect(() => {
    const supplier = suppliers.find(s => s.id === supplierId);
    if (supplier) {
      setForm(current => ({ ...current, supplier }));
      setErrors(current => ({ ...current, supplier: undefined }));
    }
  }, [supplierId, suppliers]);

  const set = <K extends keyof PurchaseForm>(key: K, value: PurchaseForm[K]) =>
    setForm(current => ({ ...current, [key]: value }));

  const totals = useMemo(
    () =>
      purchaseTotals({ lines: form.lines, gstPercent: Number(form.gst) || 0 }),
    [form.lines, form.gst],
  );

  const setItemField = (key: keyof typeof item) => (value: string) => {
    setItem(current => ({ ...current, [key]: value }));
    setItemError(null);
  };

  const addItem = () => {
    const problem = validateItem(item.name, item.qty, item.rate);
    if (problem) {
      setItemError(problem);
      return;
    }
    set('lines', [...form.lines, toLine(item.name, item.qty, item.rate)]);
    setErrors(current => ({ ...current, lines: undefined }));
    setItem({ name: '', qty: '', rate: '' });
  };

  const save = () => {
    const today = new Date();
    const found = validatePurchase(form, today);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() => createPurchase(toNewPurchase(form, today)));
  };

  return (
    <View style={styles.screen}>
      <AppBar title="New Purchase" onBack={() => navigation.goBack()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <NavRow
          title={form.supplier ? form.supplier.name : 'SELECT SUPPLIER*'}
          subtitle={form.supplier?.city || undefined}
          onPress={() => navigation.navigate('PickPurchaseSupplier')}
        />
        {errors.supplier ? (
          <Text style={styles.error}>{errors.supplier}</Text>
        ) : null}

        <Card>
          <Text style={styles.heading}>Items</Text>
          {form.lines.map((line, index) => (
            <View key={`${line.name}-${index}`} style={styles.line}>
              <View style={styles.lineText}>
                <Text style={styles.lineName}>{line.name}</Text>
                <Text style={styles.meta}>
                  {line.qty} × {formatRupees(line.rate)}
                </Text>
              </View>
              <Text style={styles.lineAmount}>
                {formatCompactRupees(lineAmount(line))}
              </Text>
              <Pressable
                hitSlop={8}
                onPress={() =>
                  set(
                    'lines',
                    form.lines.filter((_, i) => i !== index),
                  )
                }
              >
                <Text style={styles.remove}>REMOVE</Text>
              </Pressable>
            </View>
          ))}
          {errors.lines ? (
            <Text style={styles.error}>{errors.lines}</Text>
          ) : null}

          <Field
            label="Item (e.g. Cotton 40s, metres)"
            value={item.name}
            onChangeText={setItemField('name')}
          />
          <View style={styles.pair}>
            <Field
              flex
              label="Quantity"
              value={item.qty}
              onChangeText={text => setItemField('qty')(decimalOnly(text))}
              keyboardType="decimal-pad"
            />
            <Field
              flex
              label="Rate (₹)"
              value={item.rate}
              onChangeText={text => setItemField('rate')(decimalOnly(text))}
              keyboardType="decimal-pad"
            />
          </View>
          {itemError ? <Text style={styles.error}>{itemError}</Text> : null}
          <Pressable style={styles.add} onPress={addItem}>
            <Text style={styles.addText}>+ ADD ITEM</Text>
          </Pressable>
        </Card>

        <Card>
          <Field
            label="GST %"
            value={form.gst}
            onChangeText={text => set('gst', decimalOnly(text))}
            keyboardType="decimal-pad"
          />
          <Field
            label="Expected delivery (DD/MM/YYYY)"
            value={form.expectedText}
            onChangeText={text => {
              set('expectedText', text);
              setErrors(current => ({ ...current, expectedDate: undefined }));
            }}
            keyboardType="numbers-and-punctuation"
            error={errors.expectedDate}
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
        label={saving ? 'SAVING...' : 'CREATE PURCHASE ORDER'}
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
  line: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 10 },
  lineText: { flex: 1 },
  lineName: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { marginTop: 2, fontSize: 13, color: colors.muted },
  lineAmount: { fontSize: 15, fontWeight: '800', color: colors.text },
  remove: { fontSize: 11, fontWeight: '800', color: colors.error },
  pair: { flexDirection: 'row', gap: 16 },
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
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: { fontSize: 15, color: colors.muted },
  total: { fontSize: 22, fontWeight: '800', color: colors.text },
});
