import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import { SupplierErrors, validateSupplier } from '../../suppliers/supplierForm';
import { useSuppliers } from '../../suppliers/store';
import type { NewSupplier } from '../../suppliers/types';
import { colors } from '../../theme';
import { digitsOnly } from '../../utils/input';

const EMPTY: NewSupplier = {
  name: '',
  phone: '',
  city: '',
  gstin: '',
  address: '',
};

export default function AddSupplierScreen() {
  const navigation = useNavigation();
  const { addSupplier } = useSuppliers();
  const [form, setForm] = useState<NewSupplier>(EMPTY);
  const [errors, setErrors] = useState<SupplierErrors>({});

  const dirty = Object.values(form).some(Boolean);
  const allowLeaving = useDiscardGuard(dirty, 'Discard supplier?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const set = (key: keyof NewSupplier) => (value: string) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
  };

  const save = () => {
    const found = validateSupplier(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() =>
      addSupplier({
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
      <AppBar title="Add Supplier" onBack={() => navigation.goBack()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.form}
      >
        <Field
          label="Supplier Name"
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
        label={saving ? 'SAVING...' : 'SAVE SUPPLIER'}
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
