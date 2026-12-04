import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import type { MoreStackParamList } from '../../navigation/types';
import { DeliveryErrors, validateDelivery } from '../../packing/packing';
import { usePacking } from '../../packing/store';
import type { NewDelivery } from '../../packing/types';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'ConfirmDelivery'>;

const EMPTY: NewDelivery = { receiver: '', note: '' };

export default function ConfirmDeliveryScreen({ navigation, route }: Props) {
  const { packages, confirmDelivery } = usePacking();
  const pkg = packages.find(p => p.id === route.params.packageId);
  const [form, setForm] = useState<NewDelivery>(EMPTY);
  const [errors, setErrors] = useState<DeliveryErrors>({});

  const allowLeaving = useDiscardGuard(
    Object.values(form).some(Boolean),
    'Discard delivery?',
  );
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const set = (key: keyof NewDelivery) => (value: string) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors({});
  };

  const save = () => {
    const found = validateDelivery(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    if (pkg) {
      saveAndLeave(() =>
        confirmDelivery(pkg.id, {
          receiver: form.receiver.trim(),
          note: form.note.trim(),
        }),
      );
    }
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={`Delivery · ${pkg?.number ?? ''}`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.form}
      >
        <Field
          label="Received by"
          required
          value={form.receiver}
          onChangeText={set('receiver')}
          error={errors.receiver}
        />
        <Field label="Note" value={form.note} onChangeText={set('note')} />
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'CONFIRM DELIVERY'}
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
