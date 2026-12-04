import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export type Tone = 'warning' | 'success' | 'danger' | 'neutral';

const TONES = {
  warning: { bg: colors.warningLight, fg: colors.warning },
  success: { bg: colors.primaryLight, fg: colors.primary },
  danger: { bg: colors.errorLight, fg: colors.error },
  neutral: { bg: colors.surface, fg: colors.muted },
} as const;

/** A small coloured label, e.g. an order's status. */
export default function StatusBadge({
  label,
  tone,
}: {
  label: string;
  tone: Tone;
}) {
  return (
    <View style={[styles.badge, { backgroundColor: TONES[tone].bg }]}>
      <Text style={[styles.text, { color: TONES[tone].fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  text: { fontSize: 11, fontWeight: '800' },
});
