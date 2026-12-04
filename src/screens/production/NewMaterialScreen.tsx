import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card, Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import type { MoreStackParamList } from '../../navigation/types';
import {
  balancesFor,
  MaterialErrors,
  validateMaterial,
} from '../../production/materials';
import { useMaterials } from '../../production/materialsStore';
import { useProduction } from '../../production/store';
import { colors } from '../../theme';
import { decimalOnly } from '../../utils/input';

type Props = NativeStackScreenProps<MoreStackParamList, 'NewMaterial'>;

/** Issue material to a karigar for a job, or take unused material back. */
export default function NewMaterialScreen({ navigation, route }: Props) {
  const { jobId, kind } = route.params;
  const { jobs } = useProduction();
  const { moves, record } = useMaterials();
  const job = jobs.find(j => j.id === jobId);
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<MaterialErrors>({});

  const allowLeaving = useDiscardGuard(!!(name || qty || note), 'Discard?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  if (!job) {
    return (
      <View style={styles.screen}>
        <AppBar title="Material" onBack={() => navigation.goBack()} />
      </View>
    );
  }
  const held = balancesFor(moves, jobId).filter(b => b.held > 0);

  const save = () => {
    const input = { jobId, kind, name, qty: Number(qty) || 0, note };
    const found = validateMaterial(input, moves);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() => record(input));
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={`${kind === 'issue' ? 'Issue material' : 'Return material'} · ${
          job.number
        }`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {kind === 'return' && held.length > 0 ? (
          <Card style={styles.card}>
            <Text style={styles.heading}>With {job.karigarName}</Text>
            {held.map(b => (
              <Text key={b.name} style={styles.meta}>
                {b.name}: {b.held}
              </Text>
            ))}
          </Card>
        ) : null}
        <Card style={styles.card}>
          <Field
            label="Material"
            required
            value={name}
            onChangeText={t => {
              setName(t);
              setErrors({});
            }}
            error={errors.name}
          />
          <Field
            label="Quantity"
            required
            value={qty}
            onChangeText={t => {
              setQty(decimalOnly(t));
              setErrors({});
            }}
            keyboardType="decimal-pad"
            error={errors.qty}
          />
          <Field label="Note" value={note} onChangeText={setNote} />
        </Card>
      </ScrollView>
      <BottomButton
        label={
          saving ? 'SAVING...' : kind === 'issue' ? 'ISSUE' : 'RECORD RETURN'
        }
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16 },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  meta: { marginTop: 6, fontSize: 13, color: colors.muted },
});
