import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCatalog } from '../../catalog/store';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import Chip from '../../components/Chip';
import { Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import {
  MovementErrors,
  stockOf,
  validateMovement,
} from '../../inventory/ledger';
import { useInventory } from '../../inventory/store';
import {
  Bucket,
  BUCKETS,
  MovementInput,
  MovementKind,
} from '../../inventory/types';
import {
  BUCKET_LABEL,
  KIND_LABEL,
  WAREHOUSES,
} from '../../inventory/warehouses';
import type { InventoryStackParamList } from '../../navigation/types';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<InventoryStackParamList, 'Movement'>;

const KINDS = Object.keys(KIND_LABEL) as MovementKind[];
/** Stock in/out can touch any bucket; the rest work on available stock. */
const USES_BUCKET: readonly MovementKind[] = ['inward', 'outward'];

/** Keeps digits, plus a leading minus for adjustments. */
const cleanQty = (text: string, signed: boolean) =>
  (signed && text.startsWith('-') ? '-' : '') + text.replace(/\D/g, '');

export default function MovementScreen({ navigation, route }: Props) {
  const { designId } = route.params;
  const { designs } = useCatalog();
  const { entries, record } = useInventory();
  const [kind, setKind] = useState<MovementKind>('inward');
  const [warehouseId, setWarehouseId] = useState(WAREHOUSES[0].id);
  const [toWarehouseId, setToWarehouseId] = useState('');
  const [bucket, setBucket] = useState<Bucket>('available');
  const [qtyText, setQtyText] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<MovementErrors>({});

  const allowLeaving = useDiscardGuard(
    !!(qtyText || note),
    'Discard movement?',
  );
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const designName = designs.find(d => d.id === designId)?.name ?? 'Design';
  const here = useMemo(
    () => stockOf(entries, designId, warehouseId),
    [entries, designId, warehouseId],
  );

  const save = () => {
    const input: MovementInput = {
      kind,
      designId,
      warehouseId,
      toWarehouseId: kind === 'transfer' ? toWarehouseId : undefined,
      bucket: USES_BUCKET.includes(kind) ? bucket : 'available',
      qty: Number(qtyText),
      note,
    };
    const found = validateMovement(input, entries);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() => record(input));
  };

  const pickKind = (next: MovementKind) => {
    setKind(next);
    setErrors({});
    if (next !== 'adjustment') {
      setQtyText(current => current.replace('-', ''));
    }
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={`Record · ${designName}`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.form}
      >
        <Text style={styles.label}>What happened</Text>
        <View style={styles.chips}>
          {KINDS.map(k => (
            <Chip
              key={k}
              label={KIND_LABEL[k]}
              on={k === kind}
              onPress={() => pickKind(k)}
            />
          ))}
        </View>

        <Text style={styles.label}>
          {kind === 'transfer' ? 'From' : 'Warehouse'}
        </Text>
        <View style={styles.chips}>
          {WAREHOUSES.map(w => (
            <Chip
              key={w.id}
              label={w.name}
              on={w.id === warehouseId}
              onPress={() => setWarehouseId(w.id)}
            />
          ))}
        </View>

        {kind === 'transfer' ? (
          <>
            <Text style={styles.label}>To</Text>
            <View style={styles.chips}>
              {WAREHOUSES.filter(w => w.id !== warehouseId).map(w => (
                <Chip
                  key={w.id}
                  label={w.name}
                  on={w.id === toWarehouseId}
                  onPress={() => {
                    setToWarehouseId(w.id);
                    setErrors(c => ({ ...c, toWarehouse: undefined }));
                  }}
                />
              ))}
            </View>
            {errors.toWarehouse ? (
              <Text style={styles.error}>{errors.toWarehouse}</Text>
            ) : null}
          </>
        ) : null}

        {USES_BUCKET.includes(kind) ? (
          <>
            <Text style={styles.label}>Stock type</Text>
            <View style={styles.chips}>
              {BUCKETS.map(b => (
                <Chip
                  key={b}
                  label={BUCKET_LABEL[b]}
                  on={b === bucket}
                  onPress={() => setBucket(b)}
                />
              ))}
            </View>
          </>
        ) : null}

        <Text style={styles.hint}>
          Here now: {here.available} available · {here.reserved} reserved
        </Text>
        <Field
          label={
            kind === 'adjustment' ? 'Change (use - to remove)' : 'Quantity'
          }
          required
          value={qtyText}
          onChangeText={text => {
            setQtyText(cleanQty(text, kind === 'adjustment'));
            setErrors(c => ({ ...c, qty: undefined }));
          }}
          keyboardType={
            kind === 'adjustment' ? 'numbers-and-punctuation' : 'number-pad'
          }
          error={errors.qty}
        />
        <Field
          label={kind === 'adjustment' ? 'Reason' : 'Note'}
          required={kind === 'adjustment'}
          value={note}
          onChangeText={text => {
            setNote(text);
            setErrors(c => ({ ...c, note: undefined }));
          }}
          error={errors.note}
        />
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'SAVE'}
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  form: { padding: 16, paddingBottom: 32 },
  label: { fontSize: 12, color: colors.muted, marginTop: 18, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  hint: {
    marginTop: 20,
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
  },
  error: { color: colors.error, fontSize: 12, marginTop: 6 },
});
