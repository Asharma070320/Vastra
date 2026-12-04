import React, { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';
import { DEV_OTP, useAuth } from '../../auth/AuthContext';
import PinPad from '../../components/PinPad';
import { useCountdown } from '../../hooks/useCountdown';
import { useTimeout } from '../../hooks/useTimeout';
import AuthLayout, { authStyles } from './AuthLayout';

const RESEND_SECONDS = 30;

export default function OtpScreen() {
  const { phone, verifyOtp, backToPhone } = useAuth();
  const [code, setCode] = useState('');
  const [bad, setBad] = useState(false);
  const { secondsLeft, isDone, restart } = useCountdown(RESEND_SECONDS);
  const schedule = useTimeout();

  useEffect(() => {
    if (code.length === 6 && !verifyOtp(code)) {
      setBad(true);
      schedule(() => {
        setCode('');
        setBad(false);
      }, 600);
    }
  }, [code, verifyOtp, schedule]);

  return (
    <AuthLayout
      title="Verify OTP"
      subtitle={`Enter the 6-digit code sent to +91 ${phone}`}
      onBack={backToPhone}
    >
      {bad ? <Text style={authStyles.error}>Wrong OTP, try again</Text> : null}
      <PinPad value={code} onChange={setCode} error={bad} masked={false} />

      <Pressable
        disabled={!isDone}
        onPress={restart}
        style={authStyles.linkWrap}
      >
        <Text style={[authStyles.link, !isDone && authStyles.linkDisabled]}>
          {isDone ? 'Resend OTP' : `Resend OTP in ${secondsLeft}s`}
        </Text>
      </Pressable>

      {__DEV__ ? (
        <Text style={authStyles.devHint}>Dev mode: use OTP {DEV_OTP}</Text>
      ) : null}
    </AuthLayout>
  );
}
