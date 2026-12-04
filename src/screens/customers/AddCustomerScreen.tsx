import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import { CustomerErrors, validateCustomer } from '../../orders/customerForm';
import { useOrders } from '../../orders/store';
import type { NewCustomer } from '../../orders/types';
import { colors } from '../../theme';
import { digitsOnly } from '../../utils/input';

const EMPTY: NewCustomer = {
  name: '',
  phone: '',
  city: '',
  gstin: '',
  address: '',
};

export default function AddCustomerScreen() {
  const navigation = useNavigation();
  const customerId = (useRoute().params as { customerId?: string } | undefined)
    ?.customerId;
  const { customers, addCustomer, updateCustomer } = useOrders();
  const existing = customers.find(c => c.id === customerId);
  const [form, setForm] = useState<NewCustomer>(() =>
    existing
      ? {
          name: existing.name,
          phone: existing.phone,
          city: existing.city,
          gstin: existing.gstin,
          address: existing.address,
        }
      : EMPTY,
  );
  const [errors, setErrors] = useState<CustomerErrors>({});

  const dirty = existing
    ? Object.keys(form).some(
        k => form[k as keyof NewCustomer] !== existing[k as keyof NewCustomer],
      )
    : Object.values(form).some(Boolean);
  const allowLeaving = useDiscardGuard(dirty, 'Discard customer?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const set = (key: keyof NewCustomer) => (value: string) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
  };

  const save = () => {
    const found = validateCustomer(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    const values = {
      name: form.name.trim(),
      phone: form.phone,
      city: form.city.trim(),
      gstin: form.gstin,
      address: form.address.trim(),
    };
    saveAndLeave(() =>
      existing ? updateCustomer(existing.id, values) : addCustomer(values),
    );
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={existing ? 'Edit Customer' : 'Add Customer'}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.form}
      >
        <Field
          label="Customer Name"
          required
          value={form.name}
          onChangeText={set('name')}
          error={errors.name}
        />
        <Field
          label="Mobile Number"
          value={form.phone}
          onChangeText={text => set('phone')(digitsOnly(text).slice(0, 10))}
          keyboardType="number-pad"
          error={errors.phone}
        />
        <Field label="City" value={form.city} onChangeText={set('city')} />
        <Field
          label="GSTIN"
          value={form.gstin}
          onChangeText={text => set('gstin')(text.toUpperCase().slice(0, 15))}
          autoCapitalize="characters"
          error={errors.gstin}
        />
        <Field
          label="Address"
          value={form.address}
          onChangeText={set('address')}
          multiline
        />
      </ScrollView>
      <BottomButton
        label={
          saving ? 'SAVING...' : existing ? 'SAVE CHANGES' : 'SAVE CUSTOMER'
        }
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  form: { padding: 16, paddingTop: 24 },
});
