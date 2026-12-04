import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';

type Props = { header: React.ReactNode; children: React.ReactNode };

/** A green header with the page content on a rounded sheet below it. */
export default function ScreenSheet({ header, children }: Props) {
  return (
    <View style={styles.screen}>
      {header}
      <View style={styles.sheet}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.header },
  sheet: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
});
