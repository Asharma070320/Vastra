import React, { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import PinPad from '../../components/PinPad';
import { useTimeout } from '../../hooks/useTimeout';
import AuthLayout, { authStyles } from './AuthLayout';

export default function UnlockScreen() {
  const { phone, unlock, logout } = useAuth();
  const schedule = useTimeout();
  const [pin, setPin] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (pin.length !== 6) {
      return;
    }
    (async () => {
      const r = await unlock(pin);
      if (!r.ok) {
        setMsg(
          r.attemptsLeft > 0
            ? `Wrong MPIN. ${r.attemptsLeft} attempt(s) left.`
            : 'Too many attempts. Please log in again.',
        );
        schedule(() => setPin(''), 500);
      }
    })();
  }, [pin, unlock, schedule]);

  return (
    <AuthLayout
      title="Enter MPIN"
      subtitle={`Welcome back, +91 ${phone.slice(0, 2)}XXXXXX${phone.slice(
        -2,
      )}`}
    >
      {msg ? <Text style={authStyles.error}>{msg}</Text> : null}
      <PinPad
        value={pin}
        onChange={t => {
          setMsg('');
          setPin(t);
        }}
        error={!!msg}
      />
      <Pressable onPress={logout} style={authStyles.linkWrap}>
        <Text style={authStyles.link}>Forgot MPIN? Login with OTP</Text>
      </Pressable>
    </AuthLayout>
  );
}
