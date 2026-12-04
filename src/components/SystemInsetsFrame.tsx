import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  SafeAreaInsetsContext,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useKeyboardHeight } from '../hooks/useKeyboardHeight';
import { colors } from '../theme';

/**
 * The app draws edge to edge, so the system navigation bar and the keyboard
 * both sit on top of it. This frame is the one place that deals with them:
 * it keeps everything inside it clear of whichever is showing at the bottom
 * (the keyboard while typing, the navigation bar otherwise), so no screen
 * needs its own padding, and buttons and inputs are never covered.
 *
 * The keyboard height Android reports leaves out the navigation bar, which
 * the keyboard also covers, so that is added back.
 *
 * Children see a bottom inset of 0, since the frame has already used it.
 */
export default function SystemInsetsFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();

  const inner = useMemo(() => ({ ...insets, bottom: 0 }), [insets]);

  return (
    <View
      style={[
        styles.frame,
        {
          paddingBottom:
            keyboard > 0 ? keyboard + insets.bottom : insets.bottom,
        },
      ]}
    >
      <SafeAreaInsetsContext.Provider value={inner}>
        {children}
      </SafeAreaInsetsContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, backgroundColor: colors.card },
});
