import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme';

type Props = { label: string; onPress: () => void };

/** A text button for the right side of the AppBar. */
export default function AppBarAction({ label, onPress }: Props) {
  return (
    <Pressable hitSlop={10} onPress={onPress} accessibilityRole="button">
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  text: { color: colors.onPrimary, fontWeight: '800', fontSize: 14 },
});
