import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as Keychain from 'react-native-keychain';
import { createRequiredContext } from '../utils/createRequiredContext';

// DEV ONLY: fixed OTP until a real SMS service (Firebase / MSG91 / ...) is wired in.
export const DEV_OTP = '123456';
export const MAX_MPIN_ATTEMPTS = 5;

const SERVICE = 'vastra.mpin';

type Stage = 'loading' | 'phone' | 'otp' | 'setMpin' | 'locked' | 'in';

type AuthState = {
  stage: Stage;
  phone: string;
  sendOtp: (phone: string) => void;
  verifyOtp: (code: string) => boolean;
  saveMpin: (mpin: string) => Promise<void>;
  unlock: (mpin: string) => Promise<{ ok: boolean; attemptsLeft: number }>;
  backToPhone: () => void;
  /** Replaces the MPIN. False when `current` is not the saved MPIN. */
  changeMpin: (current: string, next: string) => Promise<boolean>;
  logout: () => Promise<void>;
};

const [AuthContextProvider, useAuth] = createRequiredContext<AuthState>('Auth');

export { useAuth };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<Stage>('loading');
  const [phone, setPhone] = useState('');
  // A ref (not state) so counting a failure never changes `unlock`'s identity,
  // which would re-run the unlock check and burn all attempts on one wrong PIN.
  const failedRef = useRef(0);

  useEffect(() => {
    (async () => {
      const saved = await Keychain.getGenericPassword({ service: SERVICE });
      if (saved) {
        setPhone(saved.username);
        setStage('locked');
      } else {
        setStage('phone');
      }
    })();
  }, []);

  const sendOtp = useCallback((p: string) => {
    setPhone(p);
    setStage('otp');
  }, []);

  const verifyOtp = useCallback((code: string) => {
    if (code === DEV_OTP) {
      setStage('setMpin');
      return true;
    }
    return false;
  }, []);

  const saveMpin = useCallback(
    async (mpin: string) => {
      await Keychain.setGenericPassword(phone, mpin, { service: SERVICE });
      failedRef.current = 0;
      setStage('in');
    },
    [phone],
  );

  const logout = useCallback(async () => {
    await Keychain.resetGenericPassword({ service: SERVICE });
    setPhone('');
    failedRef.current = 0;
    setStage('phone');
  }, []);

  const unlock = useCallback(
    async (mpin: string) => {
      const saved = await Keychain.getGenericPassword({ service: SERVICE });
      if (saved && saved.password === mpin) {
        failedRef.current = 0;
        setStage('in');
        return { ok: true, attemptsLeft: MAX_MPIN_ATTEMPTS };
      }
      failedRef.current += 1;
      const next = failedRef.current;
      if (next >= MAX_MPIN_ATTEMPTS) {
        // Too many wrong tries: force a fresh OTP login.
        await logout();
        return { ok: false, attemptsLeft: 0 };
      }
      return { ok: false, attemptsLeft: MAX_MPIN_ATTEMPTS - next };
    },
    [logout],
  );

  const changeMpin = useCallback(async (current: string, next: string) => {
    const saved = await Keychain.getGenericPassword({ service: SERVICE });
    if (!saved || saved.password !== current) {
      return false;
    }
    await Keychain.setGenericPassword(saved.username, next, {
      service: SERVICE,
    });
    return true;
  }, []);

  const backToPhone = useCallback(() => setStage('phone'), []);

  const value = useMemo(
    () => ({
      stage,
      phone,
      sendOtp,
      verifyOtp,
      saveMpin,
      unlock,
      backToPhone,
      changeMpin,
      logout,
    }),
    [
      stage,
      phone,
      sendOtp,
      verifyOtp,
      saveMpin,
      unlock,
      backToPhone,
      changeMpin,
      logout,
    ],
  );

  return <AuthContextProvider value={value}>{children}</AuthContextProvider>;
}
