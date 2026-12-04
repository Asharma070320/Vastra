import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

/** Full-width action bar fixed to the bottom of a screen. */
export default function BottomButton({ label, onPress, disabled }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.bar, { paddingBottom: insets.bottom }]}
    >
      <View style={styles.inner}>
        <Text style={styles.text}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.primary },
  inner: { height: 52, alignItems: 'center', justifyContent: 'center' },
  text: {
    color: colors.onPrimary,
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 0.8,
  },
});
