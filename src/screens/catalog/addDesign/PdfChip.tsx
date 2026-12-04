import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from '../../../components/Icon';
import { colors } from '../../../theme';

type Props = { name: string; onRemove: () => void };

export default function PdfChip({ name, onRemove }: Props) {
  return (
    <View style={styles.chip}>
      <Icon name="pdf" size={16} color={colors.primary} />
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
      <Pressable onPress={onRemove} hitSlop={8}>
        <Icon name="close" size={16} color={colors.muted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 6,
  },
  name: { flex: 1, color: colors.text, fontSize: 13 },
});
