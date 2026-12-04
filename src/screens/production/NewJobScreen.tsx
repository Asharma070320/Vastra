import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCatalog } from '../../catalog/store';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import Chip from '../../components/Chip';
import { Card, Field, NavRow } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import type { MoreStackParamList } from '../../navigation/types';
import {
  EMPTY_JOB_FORM,
  JobErrors,
  JobForm,
  toNewJob,
  validateJob,
} from '../../production/forms';
import { JOB_TYPES } from '../../production/jobs';
import { useProduction } from '../../production/store';
import { colors } from '../../theme';
import { decimalOnly, digitsOnly } from '../../utils/input';

type Props = NativeStackScreenProps<MoreStackParamList, 'NewJob'>;

export default function NewJobScreen({ navigation, route }: Props) {
  const { designs } = useCatalog();
  const { karigars, createJob } = useProduction();
  const [form, setForm] = useState<JobForm>(EMPTY_JOB_FORM);
  const [errors, setErrors] = useState<JobErrors>({});

  const dirty =
    form.design !== null ||
    form.karigar !== null ||
    !!(
      form.qty ||
      form.rate ||
      form.dueText ||
      form.materials ||
      form.instructions
    );
  const allowLeaving = useDiscardGuard(dirty, 'Discard job?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  // Values handed back by the design and karigar pickers.
  const params = route.params;
  useEffect(() => {
    const design = designs.find(d => d.id === params?.designId);
    if (design) {
      setForm(current => ({ ...current, design }));
      setErrors(current => ({ ...current, design: undefined }));
    }
  }, [params?.designId, designs]);
  useEffect(() => {
    const karigar = karigars.find(k => k.id === params?.karigarId);
    if (karigar) {
      setForm(current => ({ ...current, karigar }));
      setErrors(current => ({ ...current, karigar: undefined }));
    }
  }, [params?.karigarId, karigars]);

  const set = <K extends keyof JobForm>(key: K, value: JobForm[K]) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({
      ...current,
      [key]: undefined,
      dueDate: undefined,
    }));
  };

  const save = () => {
    const today = new Date();
    const found = validateJob(form, today);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() => createJob(toNewJob(form, today)));
  };

  return (
    <View style={styles.screen}>
      <AppBar title="New Job Slip" onBack={() => navigation.goBack()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <NavRow
          title={form.design ? form.design.name : 'SELECT DESIGN'}
          subtitle={form.design ? 'Tap to change' : undefined}
          onPress={() => navigation.navigate('PickJobDesign')}
        />
        {errors.design ? (
          <Text style={styles.error}>{errors.design}</Text>
        ) : null}
        <NavRow
          title={form.karigar ? form.karigar.name : 'SELECT KARIGAR'}
          subtitle={form.karigar?.skill || undefined}
          onPress={() => navigation.navigate('PickKarigar')}
        />
        {errors.karigar ? (
          <Text style={styles.error}>{errors.karigar}</Text>
        ) : null}

        <Card>
          <Text style={styles.label}>Job type</Text>
          <View style={styles.chips}>
            {JOB_TYPES.map(type => (
              <Chip
                key={type}
                label={type}
                on={type === form.jobType}
                onPress={() => set('jobType', type)}
              />
            ))}
          </View>
          <Field
            label="Quantity (pieces)"
            required
            value={form.qty}
            onChangeText={text => set('qty', digitsOnly(text))}
            keyboardType="number-pad"
            error={errors.qty}
          />
          <Field
            label="Rate per piece (₹)"
            value={form.rate}
            onChangeText={text => set('rate', decimalOnly(text))}
            keyboardType="decimal-pad"
            error={errors.rate}
          />
          <Field
            label="Due date (DD/MM/YYYY)"
            value={form.dueText}
            onChangeText={text => set('dueText', text)}
            keyboardType="numbers-and-punctuation"
            error={errors.dueDate}
          />
          <Field
            label="Materials given"
            value={form.materials}
            onChangeText={text => set('materials', text)}
            multiline
          />
          <Field
            label="Instructions"
            value={form.instructions}
            onChangeText={text => set('instructions', text)}
            multiline
          />
        </Card>
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'CREATE JOB'}
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingBottom: 32 },
  label: { fontSize: 12, color: colors.muted, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  error: { color: colors.error, fontSize: 12, marginTop: 6, marginLeft: 16 },
});
