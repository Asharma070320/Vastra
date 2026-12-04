import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme';

type Props = {
  label: string;
  on: boolean;
  onPress: () => void;
};

/** Pill-shaped filter option; filled when selected. */
export default function Chip({ label, on, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, on && styles.chipOn]}
      accessibilityState={{ selected: on }}
    >
      <Text style={[styles.text, on && styles.textOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.header, borderColor: colors.header },
  text: { fontSize: 13, fontWeight: '600', color: colors.text },
  textOn: { color: colors.onPrimary },
});
