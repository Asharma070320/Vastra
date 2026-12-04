import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import type { MoreStackParamList } from '../../navigation/types';
import { jobTotals, validateProgress } from '../../production/jobs';
import { useProduction } from '../../production/store';
import { colors } from '../../theme';
import { digitsOnly } from '../../utils/input';

type Props = NativeStackScreenProps<MoreStackParamList, 'AddProgress'>;

export default function AddProgressScreen({ navigation, route }: Props) {
  const { jobs, recordProgress } = useProduction();
  const job = jobs.find(j => j.id === route.params.jobId);
  const [done, setDone] = useState('');
  const [rejected, setRejected] = useState('');
  const [rework, setRework] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  const allowLeaving = useDiscardGuard(
    !!(done || rejected || rework || remarks),
    'Discard output?',
  );
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  if (!job) {
    return (
      <View style={styles.screen}>
        <AppBar title="Record output" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const { pending } = jobTotals(job);
  const edit = (set: (value: string) => void) => (text: string) => {
    set(digitsOnly(text));
    setError('');
  };

  const save = () => {
    const input = {
      done: Number(done),
      rejected: Number(rejected),
      rework: Number(rework),
      remarks: remarks.trim(),
    };
    const problem = validateProgress(job, input);
    if (problem) {
      setError(problem);
      return;
    }
    saveAndLeave(() => recordProgress(job.id, input));
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={`Output · ${job.number}`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.form}
      >
        <Text style={styles.hint}>{pending} pieces still pending</Text>
        <Field
          label="Completed (good pieces)"
          value={done}
          onChangeText={edit(setDone)}
          keyboardType="number-pad"
        />
        <Field
          label="Rejected"
          value={rejected}
          onChangeText={edit(setRejected)}
          keyboardType="number-pad"
        />
        <Field
          label="Sent for rework"
          value={rework}
          onChangeText={edit(setRework)}
          keyboardType="number-pad"
        />
        <Field label="Remarks" value={remarks} onChangeText={setRemarks} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'SAVE OUTPUT'}
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  form: { padding: 16, paddingTop: 24 },
  hint: { fontSize: 14, fontWeight: '700', color: colors.primary },
  error: { color: colors.error, fontSize: 13, marginTop: 12 },
});
