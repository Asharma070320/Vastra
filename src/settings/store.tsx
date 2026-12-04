import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createRequiredContext } from '../utils/createRequiredContext';
import { readJson, writeJson } from '../utils/storage';
import { DEFAULT_SETTINGS, normalizeSettings, Settings } from './settings';

const SETTINGS_KEY = 'vastra.settings.v1';

type SettingsState = {
  ready: boolean;
  settings: Settings;
  save: (next: Settings) => Promise<void>;
};

const [SettingsContextProvider, useSettings] =
  createRequiredContext<SettingsState>('Settings');

export { useSettings };

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    readJson<Partial<Settings> | null>(SETTINGS_KEY, null).then(saved => {
      if (active) {
        setSettings(normalizeSettings(saved));
        setReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const save = useCallback(async (next: Settings) => {
    setSettings(next);
    await writeJson(SETTINGS_KEY, next);
  }, []);

  const value = useMemo(
    () => ({ ready, settings, save }),
    [ready, settings, save],
  );

  return (
    <SettingsContextProvider value={value}>{children}</SettingsContextProvider>
  );
}
