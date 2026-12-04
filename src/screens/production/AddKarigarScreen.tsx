import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import { KarigarErrors, validateKarigar } from '../../production/forms';
import { useProduction } from '../../production/store';
import type { NewKarigar } from '../../production/types';
import { colors } from '../../theme';
import { digitsOnly } from '../../utils/input';

const EMPTY: NewKarigar = { name: '', phone: '', skill: '' };

export default function AddKarigarScreen() {
  const navigation = useNavigation();
  const { addKarigar } = useProduction();
  const [form, setForm] = useState<NewKarigar>(EMPTY);
  const [errors, setErrors] = useState<KarigarErrors>({});

  const allowLeaving = useDiscardGuard(
    Object.values(form).some(Boolean),
    'Discard karigar?',
  );
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const set = (key: keyof NewKarigar) => (value: string) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
  };

  const save = () => {
    const found = validateKarigar(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() =>
      addKarigar({
        name: form.name.trim(),
        phone: form.phone,
        skill: form.skill.trim(),
      }),
    );
  };

  return (
    <View style={styles.screen}>
      <AppBar title="Add Karigar" onBack={() => navigation.goBack()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.form}
      >
        <Field
          label="Karigar Name"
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
        <Field
          label="Skill (e.g. Embroidery)"
          value={form.skill}
          onChangeText={set('skill')}
        />
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'SAVE KARIGAR'}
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
