import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card, Field, NavRow } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import type { OrdersStackParamList } from '../../navigation/types';
import { formatDisplayDate, toIsoDate } from '../../orders/dates';
import { useOrders } from '../../orders/store';
import { orderTotals } from '../../orders/totals';
import {
  QuotationErrors,
  formFrom,
  QuotationForm,
  toNewQuotation,
  validateQuotation,
} from '../../quotations/quotations';
import { useQuotations } from '../../quotations/store';
import { useSettings } from '../../settings/store';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';
import { decimalOnly } from '../../utils/input';
import LineRow from '../orders/newOrder/LineRow';

type Props = NativeStackScreenProps<OrdersStackParamList, 'NewQuotation'>;

const addDays = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatDisplayDate(toIsoDate(d));
};

export default function NewQuotationScreen({ navigation, route }: Props) {
  const { customers } = useOrders();
  const { quotations, createQuotation, updateQuotation } = useQuotations();
  const existing = quotations.find(q => q.id === route.params?.quotationId);
  const { settings } = useSettings();
  const [form, setForm] = useState<QuotationForm>(() =>
    existing
      ? formFrom(
          existing,
          customers.find(c => c.id === existing.customerId) ?? null,
        )
      : {
          customer: null,
          lines: [],
          discount: '',
          gst: String(settings.defaultGst),
          validText: addDays(15),
          notes: '',
        },
  );
  const [errors, setErrors] = useState<QuotationErrors>({});

  const allowLeaving = useDiscardGuard(
    !existing && (form.customer !== null || form.lines.length > 0),
    'Discard quotation?',
  );
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const params = route.params;
  useEffect(() => {
    const customer = customers.find(c => c.id === params?.customerId);
    if (customer) {
      setForm(c => ({ ...c, customer }));
      setErrors(c => ({ ...c, customer: undefined }));
    }
  }, [params?.customerId, customers]);
  useEffect(() => {
    if (params?.lines) {
      const lines = params.lines;
      setForm(c => ({ ...c, lines }));
      setErrors(c => ({ ...c, lines: undefined }));
    }
  }, [params?.lines]);

  const set = <K extends keyof QuotationForm>(
    key: K,
    value: QuotationForm[K],
  ) => {
    setForm(c => ({ ...c, [key]: value }));
    setErrors(c => ({ ...c, validUntil: undefined }));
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

  const save = () => {
    const today = new Date();
    const found = validateQuotation(form, today);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    const input = toNewQuotation(form, today);
    saveAndLeave(() =>
      existing ? updateQuotation(existing.id, input) : createQuotation(input),
    );
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={existing ? 'Edit Quotation' : 'New Quotation'}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <NavRow
          title={form.customer ? form.customer.name : 'SELECT CUSTOMER*'}
          subtitle={form.customer?.city || undefined}
          onPress={() =>
            navigation.navigate('PickCustomer', { for: 'quotation' })
          }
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
              onChangeRate={rate =>
                set(
                  'lines',
                  form.lines.map(l =>
                    l.designId === line.designId ? { ...l, rate } : l,
                  ),
                )
              }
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
              navigation.navigate('PickDesigns', {
                lines: form.lines,
                for: 'quotation',
              })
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
              onChangeText={t => set('discount', decimalOnly(t))}
              keyboardType="decimal-pad"
            />
            <Field
              flex
              label="GST %"
              value={form.gst}
              onChangeText={t => set('gst', decimalOnly(t))}
              keyboardType="decimal-pad"
            />
          </View>
          <Field
            label="Valid until (DD/MM/YYYY)"
            required
            value={form.validText}
            onChangeText={t => set('validText', t)}
            keyboardType="numbers-and-punctuation"
            error={errors.validUntil}
          />
          <Field
            label="Notes"
            value={form.notes}
            onChangeText={t => set('notes', t)}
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
        label={
          saving ? 'SAVING...' : existing ? 'SAVE CHANGES' : 'SAVE QUOTATION'
        }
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
