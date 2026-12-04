import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

/**
 * The "save, then close the form" flow shared by the add/create screens.
 * `save` ignores repeat taps while saving, skips the discard prompt and goes
 * back on success, and shows an alert (re-enabling the form) on failure.
 */
export function useSaveAndLeave(allowLeaving: () => void) {
  const navigation = useNavigation();
  const [saving, setSaving] = useState(false);

  const save = useCallback(
    async (action: () => Promise<unknown>) => {
      if (saving) {
        return;
      }
      setSaving(true);
      try {
        await action();
        allowLeaving();
        navigation.goBack();
      } catch {
        setSaving(false);
        Alert.alert(
          'Could not save',
          'Something went wrong. Please try again.',
        );
      }
    },
    [saving, allowLeaving, navigation],
  );

  return { saving, save };
}
