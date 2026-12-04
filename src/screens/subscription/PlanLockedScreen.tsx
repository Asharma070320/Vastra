import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../auth/AuthContext';
import { colors } from '../../theme';

type Props = { plan: string; endedText: string };

/** Shown instead of the app once the plan has ended. Only renewal or log out is possible. */
export default function PlanLockedScreen({ plan, endedText }: Props) {
  const { logout } = useAuth();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Text style={styles.title}>Your plan has ended</Text>
      <Text style={styles.body}>
        The {plan} plan {endedText.toLowerCase()}. Your data is safe. Contact
        Sparkroot to renew it and carry on where you left off.
      </Text>
      <View style={styles.spacer} />
      <Pressable
        style={styles.button}
        onPress={logout}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>LOG OUT</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.card,
    paddingHorizontal: 24,
  },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },
  body: { marginTop: 14, fontSize: 16, lineHeight: 24, color: colors.muted },
  spacer: { flex: 1 },
  button: {
    height: 48,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: colors.primary, fontWeight: '800' },
});
