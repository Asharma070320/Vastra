import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Icon from '../../components/Icon';
import type {
  NewCustomerCategory,
  PriceDirection,
  PriceMode,
} from '../../catalog/types';
import { colors } from '../../theme';
import { decimalOnly } from '../../utils/input';

type Props = {
  visible: boolean;
  existingNames: string[];
  onCancel: () => void;
  onSave: (c: NewCustomerCategory) => void;
};

export default function AddCategoryDialog({
  visible,
  existingNames,
  onCancel,
  onSave,
}: Props) {
  const [name, setName] = useState('');
  const [mode, setMode] = useState<PriceMode>('percent');
  const [direction, setDirection] = useState<PriceDirection>('less');
  const [amount, setAmount] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState('');

  // Start clean every time the dialog opens.
  useEffect(() => {
    if (visible) {
      setName('');
      setMode('percent');
      setDirection('less');
      setAmount('');
      setMenuOpen(false);
      setError('');
    }
  }, [visible]);

  const save = () => {
    const n = name.trim();
    const v = parseFloat(amount);
    if (!n) {
      setError('Enter a category type name');
    } else if (existingNames.some(x => x.toLowerCase() === n.toLowerCase())) {
      setError('This category type already exists');
    } else if (!isFinite(v) || v <= 0) {
      setError(mode === 'percent' ? 'Enter a percentage' : 'Enter an amount');
    } else if (mode === 'percent' && direction === 'less' && v > 100) {
      setError('Percentage cannot be more than 100');
    } else {
      onSave({ name: n, mode, direction, value: v });
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View style={styles.dialog}>
          <Text style={styles.title}>Add Customer Category Type</Text>

          <View style={styles.body}>
            <TextInput
              value={name}
              onChangeText={t => {
                setName(t);
                setError('');
              }}
              placeholder="Category Type Name"
              placeholderTextColor={colors.muted}
              style={styles.input}
              autoCapitalize="words"
            />

            <Text style={styles.help}>
              Use this to Increase or Decrease the Design's MRP. for this
              Category.
            </Text>

            <View style={styles.radios}>
              <Radio
                label={'Percentage %'}
                on={mode === 'percent'}
                onPress={() => setMode('percent')}
              />
              <Radio
                label={'Rupees ₹'}
                on={mode === 'rupees'}
                onPress={() => setMode('rupees')}
              />
            </View>

            <View style={styles.amountRow}>
              <TextInput
                value={amount}
                onChangeText={t => {
                  setAmount(decimalOnly(t));
                  setError('');
                }}
                placeholder={mode === 'percent' ? 'Percentage %' : 'Rupees ₹'}
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                style={[styles.input, styles.amountInput]}
              />
              <View style={styles.dropWrap}>
                <Pressable
                  style={styles.drop}
                  onPress={() => setMenuOpen(o => !o)}
                >
                  <Text style={styles.dropText}>
                    {direction === 'less' ? 'Less in MRP.' : 'Add in MRP.'}
                  </Text>
                  <Icon name="chevron-down" size={18} color={colors.muted} />
                </Pressable>
                {menuOpen ? (
                  <View style={styles.menu}>
                    {(
                      [
                        ['less', 'Less in MRP.'],
                        ['add', 'Add in MRP.'],
                      ] as const
                    ).map(([key, label]) => (
                      <Pressable
                        key={key}
                        style={styles.menuItem}
                        onPress={() => {
                          setDirection(key);
                          setMenuOpen(false);
                        }}
                      >
                        <Text style={styles.menuText}>{label}</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>

          <View style={styles.actions}>
            <Pressable
              style={[styles.actBtn, styles.cancel]}
              onPress={onCancel}
            >
              <Text style={styles.actText}>CANCEL</Text>
            </Pressable>
            <Pressable style={[styles.actBtn, styles.save]} onPress={save}>
              <Text style={styles.actText}>SAVE</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Radio({
  label,
  on,
  onPress,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.radio} onPress={onPress}>
      <View style={[styles.radioOuter, on && { borderColor: colors.primary }]}>
        {on ? <View style={styles.radioInner} /> : null}
      </View>
      <Text style={styles.radioText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-start',
    paddingTop: 110,
    paddingHorizontal: 20,
  },
  dialog: {
    backgroundColor: colors.card,
    borderRadius: 4,
    overflow: 'visible',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    padding: 20,
    paddingBottom: 6,
  },
  body: { paddingHorizontal: 20, paddingBottom: 20 },
  input: {
    fontSize: 16,
    color: colors.text,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.border,
    paddingVertical: 8,
    paddingHorizontal: 0,
    marginTop: 12,
  },
  help: { color: colors.text, fontSize: 13, lineHeight: 18, marginTop: 14 },
  radios: { flexDirection: 'row', gap: 24, marginTop: 14 },
  radio: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  radioText: { fontSize: 14, color: colors.text },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 20,
    marginTop: 6,
  },
  amountInput: { flex: 1 },
  dropWrap: { width: 150, zIndex: 5 },
  drop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1.5,
    borderBottomColor: colors.border,
    paddingVertical: 11,
  },
  dropText: { fontSize: 14, color: colors.text },
  menu: {
    position: 'absolute',
    top: 44,
    left: 0,
    right: 0,
    backgroundColor: colors.card,
    elevation: 8,
    borderRadius: 4,
  },
  menuItem: { paddingVertical: 14, paddingHorizontal: 14 },
  menuText: { fontSize: 14, color: colors.text },
  error: { color: colors.error, fontSize: 13, marginTop: 12 },
  actions: { flexDirection: 'row', height: 50 },
  actBtn: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  cancel: { backgroundColor: colors.primaryDark },
  save: { backgroundColor: colors.primary },
  actText: {
    color: colors.onPrimary,
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 0.5,
  },
});
