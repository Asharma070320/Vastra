import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { colors, spacing } from '../../theme';
import AuthLayout, { authStyles } from './AuthLayout';

export default function PhoneScreen() {
  const { sendOtp } = useAuth();
  const [phone, setPhone] = useState('');
  const valid = /^[6-9]\d{9}$/.test(phone);

  return (
    <AuthLayout
      title="Login"
      showTagline
      subtitle="Enter your mobile number. We will send you a 6-digit OTP."
    >
      <View style={styles.inputRow}>
        <Text style={styles.code}>+91</Text>
        <TextInput
          value={phone}
          onChangeText={t => setPhone(t.replace(/\D/g, '').slice(0, 10))}
          keyboardType="number-pad"
          placeholder="Mobile number"
          placeholderTextColor={colors.muted}
          maxLength={10}
          style={styles.input}
        />
      </View>
      {phone.length === 10 && !valid ? (
        <Text style={[authStyles.error, styles.err]}>
          Enter a valid 10-digit mobile number
        </Text>
      ) : null}

      <Pressable
        disabled={!valid}
        onPress={() => sendOtp(phone)}
        style={[authStyles.button, !valid && authStyles.buttonDisabled]}
      >
        <Text style={authStyles.buttonText}>GET OTP</Text>
      </Pressable>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1.5,
    borderBottomColor: colors.primary,
    marginBottom: spacing.lg,
  },
  code: {
    fontSize: 18,
    color: colors.text,
    marginRight: 10,
    fontWeight: '700',
  },
  input: {
    flex: 1,
    fontSize: 18,
    color: colors.text,
    height: 48,
    letterSpacing: 1,
  },
  err: { textAlign: 'left', marginTop: -spacing.sm },
});
