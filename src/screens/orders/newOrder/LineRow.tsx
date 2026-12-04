import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Icon from '../../../components/Icon';
import { lineAmount } from '../../../orders/totals';
import type { OrderLine } from '../../../orders/types';
import { colors } from '../../../theme';
import { decimalOnly } from '../../../utils/input';
import { formatCompactRupees, RUPEE } from '../../../utils/format';

type Props = {
  line: OrderLine;
  onChangeRate: (rate: number) => void;
  onRemove: () => void;
};

/** One design on the order: quantity, editable rate and amount. */
export default function LineRow({ line, onChangeRate, onRemove }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.top}>
        <Text style={styles.name}>{line.name}</Text>
        <Pressable
          hitSlop={10}
          onPress={onRemove}
          accessibilityLabel="Remove design"
        >
          <Icon name="trash" size={18} color={colors.muted} />
        </Pressable>
      </View>
      <View style={styles.bottom}>
        <Text style={styles.qty}>{line.qty} ×</Text>
        <View style={styles.rateBox}>
          <Text style={styles.rupee}>{RUPEE}</Text>
          <TextInput
            value={line.rate ? String(line.rate) : ''}
            onChangeText={text => onChangeRate(Number(decimalOnly(text)) || 0)}
            keyboardType="decimal-pad"
            placeholder="Rate"
            placeholderTextColor={colors.muted}
            style={styles.rate}
          />
        </View>
        <Text style={styles.amount}>
          {formatCompactRupees(lineAmount(line))}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  bottom: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 10 },
  qty: { fontSize: 14, color: colors.muted },
  rateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1.5,
    borderBottomColor: colors.border,
    paddingHorizontal: 4,
    minWidth: 90,
  },
  rupee: { color: colors.muted, fontSize: 14 },
  rate: {
    flex: 1,
    padding: 0,
    paddingVertical: 4,
    fontSize: 15,
    color: colors.text,
  },
  amount: {
    flex: 1,
    textAlign: 'right',
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
});
