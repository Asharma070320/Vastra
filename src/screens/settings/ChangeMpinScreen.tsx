import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../auth/AuthContext';
import { newMpinProblem } from '../../auth/mpin';
import AppBar from '../../components/AppBar';
import PinPad from '../../components/PinPad';
import { useTimeout } from '../../hooks/useTimeout';
import { colors } from '../../theme';

type Step = 'current' | 'new' | 'confirm';

const TITLE: Record<Step, string> = {
  current: 'Enter your current MPIN',
  new: 'Enter a new MPIN',
  confirm: 'Enter the new MPIN again',
};

const HINT: Record<Step, string> = {
  current: 'We need this to be sure it is you.',
  new: 'Choose 6 digits that are not easy to guess.',
  confirm: 'Type the same 6 digits once more.',
};

export default function ChangeMpinScreen() {
  const navigation = useNavigation();
  const { changeMpin } = useAuth();
  const schedule = useTimeout();
  const [step, setStep] = useState<Step>('current');
  const [current, setCurrent] = useState('');
  const [fresh, setFresh] = useState('');
  const [pin, setPin] = useState('');
  const [problem, setProblem] = useState<string | null>(null);

  // Starts the step over after showing why, so the user sees the message.
  const fail = (message: string, restart: Step) => {
    setProblem(message);
    schedule(() => {
      setProblem(null);
      setPin('');
      if (restart === 'current') {
        setCurrent('');
        setFresh('');
      }
      setStep(restart);
    }, 1200);
  };

  useEffect(() => {
    if (pin.length !== 6 || problem) {
      return;
    }
    if (step === 'current') {
      setCurrent(pin);
      setPin('');
      setStep('new');
    } else if (step === 'new') {
      const found = newMpinProblem(current, pin);
      if (found) {
        fail(found, 'new');
        return;
      }
      setFresh(pin);
      setPin('');
      setStep('confirm');
    } else if (pin !== fresh) {
      fail('The MPINs did not match. Try again.', 'new');
    } else {
      changeMpin(current, pin)
        .then(done => {
          if (done) {
            Alert.alert('MPIN changed', 'Use your new MPIN next time.', [
              { text: 'OK', onPress: () => navigation.goBack() },
            ]);
          } else {
            fail('Your current MPIN was wrong.', 'current');
          }
        })
        .catch(() => fail('Could not change the MPIN. Try again.', 'current'));
    }
    // `fail` only schedules state resets, so it is safe to leave out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin, step, problem, current, fresh, changeMpin, navigation]);

  return (
    <View style={styles.screen}>
      <AppBar title="Change MPIN" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <Text style={styles.title}>{TITLE[step]}</Text>
        <Text style={problem ? styles.error : styles.hint}>
          {problem ?? HINT[step]}
        </Text>
        <PinPad value={pin} onChange={setPin} error={!!problem} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  body: { flex: 1, padding: 24 },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  hint: { marginTop: 6, marginBottom: 24, fontSize: 14, color: colors.muted },
  error: { marginTop: 6, marginBottom: 24, fontSize: 14, color: colors.error },
});
