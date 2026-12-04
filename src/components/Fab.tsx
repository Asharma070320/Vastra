import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme';
import Icon from './Icon';

type Props = {
  label: string;
  onPress: () => void;
};

/** Floating "+ label" action button pinned to the bottom right. */
export default function Fab({ label, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
    >
      <Icon name="plus" size={22} color={colors.onPrimary} />
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    height: 52,
    paddingHorizontal: 20,
    borderRadius: 26,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    elevation: 6,
  },
  pressed: { opacity: 0.85 },
  text: {
    color: colors.onPrimary,
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 0.5,
  },
});
