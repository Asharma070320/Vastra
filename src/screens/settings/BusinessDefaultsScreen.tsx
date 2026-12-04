import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import {
  fromForm,
  SettingsErrors,
  SettingsForm,
  toForm,
  validateSettings,
} from '../../settings/settings';
import { useSettings } from '../../settings/store';
import { colors } from '../../theme';
import { decimalOnly, digitsOnly } from '../../utils/input';

export default function BusinessDefaultsScreen() {
  const navigation = useNavigation();
  const { settings, save: saveSettings } = useSettings();
  const [form, setForm] = useState<SettingsForm>(() => toForm(settings));
  const [errors, setErrors] = useState<SettingsErrors>({});

  const saved = toForm(settings);
  const dirty =
    form.defaultGst !== saved.defaultGst ||
    form.creditDays !== saved.creditDays;
  const allowLeaving = useDiscardGuard(dirty, 'Discard changes?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const set = (key: keyof SettingsForm) => (value: string) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
  };

  const save = () => {
    const found = validateSettings(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() => saveSettings(fromForm(form)));
  };

  return (
    <View style={styles.screen}>
      <AppBar title="Business defaults" onBack={() => navigation.goBack()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.form}
      >
        <Text style={styles.note}>
          These fill in new orders, purchase orders and invoices. You can still
          change them on each one.
        </Text>
        <Field
          label="Default GST %"
          value={form.defaultGst}
          onChangeText={text => set('defaultGst')(decimalOnly(text))}
          keyboardType="decimal-pad"
          error={errors.defaultGst}
        />
        <Field
          label="Invoice credit period (days)"
          value={form.creditDays}
          onChangeText={text => set('creditDays')(digitsOnly(text).slice(0, 3))}
          keyboardType="number-pad"
          error={errors.creditDays}
        />
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'SAVE'}
        onPress={save}
        disabled={saving || !dirty}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  form: { padding: 16, paddingTop: 24 },
  note: { fontSize: 13, color: colors.muted, marginBottom: 8 },
});
