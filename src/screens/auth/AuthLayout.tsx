import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand } from '../../brand';
import { colors, spacing } from '../../theme';

type Props = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  /** Show the product tagline under the brand (first screen only). */
  showTagline?: boolean;
  children: React.ReactNode;
};

export default function AuthLayout({
  title,
  subtitle,
  onBack,
  showTagline,
  children,
}: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={12}>
            <Text style={styles.back}>{'←'}</Text>
          </Pressable>
        ) : null}
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        <Text style={styles.brand}>{brand.name}</Text>
        <Text style={styles.byline}>{brand.byline}</Text>
        {showTagline ? (
          <Text style={styles.tagline}>{brand.tagline}</Text>
        ) : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <View style={styles.content}>{children}</View>
      </ScrollView>
    </View>
  );
}

export const authStyles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    height: 52,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: { backgroundColor: colors.primaryDisabled },
  buttonText: {
    color: colors.onPrimary,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  error: { color: colors.error, textAlign: 'center', marginBottom: spacing.md },
  link: { color: colors.primary, fontWeight: '700', textAlign: 'center' },
  linkDisabled: { opacity: 0.5 },
  linkWrap: { marginTop: spacing.lg },
  devHint: { textAlign: 'center', marginTop: spacing.md, color: colors.muted },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    height: 48,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  back: { fontSize: 26, color: colors.text },
  body: { paddingHorizontal: spacing.lg, flexGrow: 1 },
  brand: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 1,
  },
  byline: {
    fontSize: 12,
    color: colors.muted,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  tagline: { fontSize: 14, color: colors.text, marginTop: spacing.sm },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    marginTop: spacing.lg,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  content: { marginTop: spacing.xl },
});
