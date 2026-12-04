import React, { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import PinPad from '../../components/PinPad';
import { useTimeout } from '../../hooks/useTimeout';
import AuthLayout, { authStyles } from './AuthLayout';

export default function SetMpinScreen() {
  const { saveMpin } = useAuth();
  const schedule = useTimeout();
  const [first, setFirst] = useState('');
  const [pin, setPin] = useState('');
  const [mismatch, setMismatch] = useState(false);
  const confirming = first.length === 6;

  useEffect(() => {
    if (pin.length !== 6) {
      return;
    }
    if (!confirming) {
      setFirst(pin);
      setPin('');
      return;
    }
    if (pin === first) {
      saveMpin(pin);
    } else {
      setMismatch(true);
      schedule(() => {
        setMismatch(false);
        setPin('');
        setFirst('');
      }, 700);
    }
  }, [pin, confirming, first, saveMpin, schedule]);

  return (
    <AuthLayout
      title={confirming ? 'Confirm MPIN' : 'Set your MPIN'}
      subtitle={
        confirming
          ? 'Enter the same 6-digit MPIN again.'
          : 'Create a 6-digit MPIN. You will use it to unlock the app.'
      }
    >
      {mismatch ? (
        <Text style={authStyles.error}>MPINs did not match. Start again.</Text>
      ) : null}
      <PinPad value={pin} onChange={setPin} error={mismatch} />
    </AuthLayout>
  );
}
