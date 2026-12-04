import React, { useState } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { colors } from '../theme';
import Icon from './Icon';

type FieldProps = TextInputProps & {
  label: string;
  required?: boolean;
  error?: string;
  flex?: boolean;
};

// Underline text field with a small floating label.
export function Field({
  label,
  required,
  error,
  flex,
  style,
  ...rest
}: FieldProps) {
  const [focus, setFocus] = useState(false);
  const hasValue = !!rest.value;
  return (
    <View style={[styles.field, flex && styles.flex]}>
      <Text style={[styles.label, (focus || hasValue) && styles.labelActive]}>
        {label}
        {required ? '*' : ''}
      </Text>
      <TextInput
        {...rest}
        onFocus={e => {
          setFocus(true);
          rest.onFocus?.(e);
        }}
        onBlur={e => {
          setFocus(false);
          rest.onBlur?.(e);
        }}
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          {
            borderBottomColor: error
              ? colors.error
              : focus
              ? colors.primary
              : colors.border,
          },
          style,
        ]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

// White section card with a grey gap above it, like the reference app.
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function NavRow({
  title,
  subtitle,
  onPress,
}: {
  title: string;
  subtitle?: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.navRow}>
      <View style={styles.flex}>
        <Text style={styles.navTitle}>{title}</Text>
        {subtitle ? <Text style={styles.navSub}>{subtitle}</Text> : null}
      </View>
      <Icon name="chevron-right" size={20} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  field: { marginBottom: 8 },
  label: { fontSize: 12, color: colors.muted, marginTop: 14 },
  labelActive: { color: colors.primary },
  input: {
    fontSize: 16,
    color: colors.text,
    borderBottomWidth: 1.5,
    paddingVertical: 6,
    paddingHorizontal: 0,
    minHeight: 40,
  },
  error: { color: colors.error, fontSize: 12, marginTop: 4 },
  card: { backgroundColor: colors.card, padding: 16, marginTop: 10 },
  navRow: {
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 56,
    marginTop: 10,
  },
  navTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: 0.3,
  },
  navSub: { fontSize: 12, color: colors.primary, marginTop: 2 },
});
