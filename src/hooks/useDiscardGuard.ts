import { useCallback, useEffect, useRef } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

/**
 * Asks "Discard changes?" before leaving a screen with unsaved input (back
 * button, swipe back, etc.). Call the returned function right before leaving
 * on purpose, e.g. after a successful save, to skip the prompt.
 */
export function useDiscardGuard(dirty: boolean, title = 'Discard changes?') {
  const navigation = useNavigation();
  const allowLeaving = useRef(false);

  useEffect(() => {
    return navigation.addListener('beforeRemove', e => {
      if (!dirty || allowLeaving.current) {
        return;
      }
      e.preventDefault();
      Alert.alert(title, 'Your changes will be lost.', [
        { text: 'Keep editing', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => navigation.dispatch(e.data.action),
        },
      ]);
    });
  }, [navigation, dirty, title]);

  return useCallback(() => {
    allowLeaving.current = true;
  }, []);
}
