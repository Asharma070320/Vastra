import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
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
  const { addCustomer } = useOrders();
  const [form, setForm] = useState<NewCustomer>(EMPTY);
  const [errors, setErrors] = useState<CustomerErrors>({});

  const dirty = Object.values(form).some(Boolean);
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
    saveAndLeave(() =>
      addCustomer({
        name: form.name.trim(),
        phone: form.phone,
        city: form.city.trim(),
        gstin: form.gstin,
        address: form.address.trim(),
      }),
    );
  };

  return (
    <View style={styles.screen}>
      <AppBar title="Add Customer" onBack={() => navigation.goBack()} />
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
        label={saving ? 'SAVING...' : 'SAVE CUSTOMER'}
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
