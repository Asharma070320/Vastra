import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  DesignEdit,
  editOf,
  isChanged,
  parseTags,
  validateDesignName,
} from '../../catalog/editDesign';
import { useCatalog } from '../../catalog/store';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card, Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import type { CatalogStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import { decimalOnly, digitsOnly } from '../../utils/input';

type Props = NativeStackScreenProps<CatalogStackParamList, 'EditDesign'>;

export default function EditDesignScreen({ navigation, route }: Props) {
  const { designs, updateDesign } = useCatalog();
  const design = designs.find(d => d.id === route.params.designId);
  const [form, setForm] = useState<DesignEdit | null>(() =>
    design ? editOf(design) : null,
  );
  const [tagText, setTagText] = useState(() => design?.tags.join(', ') ?? '');
  const [nameError, setNameError] = useState('');

  const changed =
    !!design &&
    !!form &&
    isChanged(editOf(design), { ...form, tags: parseTags(tagText) });
  const allowLeaving = useDiscardGuard(changed, 'Discard changes?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  if (!design || !form) {
    return (
      <View style={styles.screen}>
        <AppBar title="Edit design" onBack={() => navigation.goBack()} />
        <Text style={styles.missing}>This design no longer exists.</Text>
      </View>
    );
  }

  const set = <K extends keyof DesignEdit>(key: K, value: DesignEdit[K]) =>
    setForm(current => (current ? { ...current, [key]: value } : current));

  const save = () => {
    const error = validateDesignName(
      form.name,
      designs.filter(d => d.id !== design.id),
    );
    if (error) {
      setNameError(error);
      return;
    }
    saveAndLeave(() =>
      updateDesign(design.id, {
        ...form,
        name: form.name.trim(),
        salesPrice: form.salesPrice.trim(),
        description: form.description.trim(),
        tags: parseTags(tagText),
        hsn: form.hsn.trim(),
      }),
    );
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={`Edit ${design.name}`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Card style={styles.card}>
          <Field
            label="Design name/number"
            required
            value={form.name}
            onChangeText={text => {
              set('name', text);
              setNameError('');
            }}
            error={nameError}
          />
          <Field
            label="Sales price"
            value={form.salesPrice}
            onChangeText={text => set('salesPrice', decimalOnly(text))}
            keyboardType="decimal-pad"
          />
          <Field
            label="Description"
            value={form.description}
            onChangeText={text => set('description', text)}
            multiline
          />
          <Field
            label="Tags (comma separated)"
            value={tagText}
            onChangeText={setTagText}
          />
        </Card>
        <Card style={styles.card}>
          <Field
            label="HSN"
            value={form.hsn}
            onChangeText={t => set('hsn', digitsOnly(t))}
            keyboardType="number-pad"
          />
          <Field
            label="GST %"
            value={form.gst}
            onChangeText={t => set('gst', decimalOnly(t))}
            keyboardType="decimal-pad"
          />
          <Field
            label="Minimum stock"
            value={form.minStock}
            onChangeText={t => set('minStock', digitsOnly(t))}
            keyboardType="number-pad"
          />
          <Field
            label="Minimum order"
            value={form.minOrder}
            onChangeText={t => set('minOrder', digitsOnly(t))}
            keyboardType="number-pad"
          />
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Sold by the set</Text>
            <Switch
              value={form.setWise}
              onValueChange={v => set('setWise', v)}
              trackColor={{ true: colors.primary }}
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Out of stock</Text>
            <Switch
              value={form.outOfStock}
              onValueChange={v => set('outOfStock', v)}
              trackColor={{ true: colors.primary }}
            />
          </View>
        </Card>
        <Card style={styles.card}>
          <Field
            label="Recipe"
            value={form.recipe}
            onChangeText={t => set('recipe', t)}
            multiline
          />
          <Field
            label="Note"
            value={form.note}
            onChangeText={t => set('note', t)}
            multiline
          />
        </Card>
        <Text style={styles.hint}>
          Photo, video and customer-category prices are kept as they are.
        </Text>
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'SAVE CHANGES'}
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
  missing: { textAlign: 'center', marginTop: 48, color: colors.muted },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  switchLabel: { fontSize: 15, color: colors.text },
  hint: { fontSize: 12, color: colors.muted },
});
