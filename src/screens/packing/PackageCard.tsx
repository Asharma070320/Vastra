import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import StatusBadge from '../../components/StatusBadge';
import { STATUS_LABEL } from '../../packing/packing';
import type { Package } from '../../packing/types';
import { colors } from '../../theme';
import { PACKAGE_TONE } from './packageTone';

type Props = { pkg: Package; onPress: () => void };

export default function PackageCard({ pkg, onPress }: Props) {
  const pieces = pkg.items.reduce((sum, item) => sum + item.qty, 0);
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.top}>
        <Text style={styles.number}>{pkg.number}</Text>
        <Text style={styles.pieces}>{pieces} pcs</Text>
      </View>
      <Text style={styles.sub} numberOfLines={1}>
        {pkg.orderNumber} · {pkg.customerName}
      </Text>
      <View style={styles.bottom}>
        <StatusBadge
          label={STATUS_LABEL[pkg.status]}
          tone={PACKAGE_TONE[pkg.status]}
        />
        <Text style={styles.meta}>{pkg.weightKg} kg</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  number: { fontSize: 16, fontWeight: '800', color: colors.text },
  pieces: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: { marginTop: 4, fontSize: 14, color: colors.muted },
  bottom: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  meta: { fontSize: 12, color: colors.muted },
});
