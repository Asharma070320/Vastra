import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme';

type Props = {
  value: string;
  length?: number;
  onChange: (next: string) => void;
  error?: boolean;
  masked?: boolean;
};

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

export default function PinPad({
  value,
  length = 6,
  onChange,
  error = false,
  masked = true,
}: Props) {
  const press = (k: string) => {
    if (k === 'del') {
      onChange(value.slice(0, -1));
    } else if (k && value.length < length) {
      onChange(value + k);
    }
  };

  return (
    <View>
      <View style={styles.boxes}>
        {Array.from({ length }).map((_, i) => {
          const filled = i < value.length;
          return (
            <View
              key={i}
              style={[
                styles.box,
                filled && styles.boxFilled,
                error && styles.boxError,
              ]}
            >
              <Text style={styles.boxText}>
                {filled ? (masked ? '•' : value[i]) : ''}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.pad}>
        {KEYS.map((k, idx) => (
          <Pressable
            key={idx}
            disabled={!k}
            onPress={() => press(k)}
            style={({ pressed }) => [
              styles.key,
              pressed && !!k && styles.keyPressed,
            ]}
          >
            <Text style={styles.keyText}>{k === 'del' ? '⌫' : k}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  boxes: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: spacing.xl,
  },
  box: {
    width: 44,
    height: 52,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  boxFilled: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  boxError: { borderColor: colors.error },
  boxText: { fontSize: 26, color: colors.text, fontWeight: '700' },
  pad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignSelf: 'center',
    width: 280,
  },
  key: {
    width: 280 / 3,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyPressed: { backgroundColor: colors.primaryLight, borderRadius: 32 },
  keyText: { fontSize: 26, color: colors.text, fontWeight: '600' },
});
