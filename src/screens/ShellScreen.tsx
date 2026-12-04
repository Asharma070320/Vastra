import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ScreenSheet from '../components/ScreenSheet';
import TopBar from '../components/TopBar';
import { colors } from '../theme';

type Props = { title: string; description: string };

/** A tab page with the shell header. Replaced as each module is built. */
export default function ShellScreen({ title, description }: Props) {
  return (
    <ScreenSheet header={<TopBar />}>
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.sub}>Coming soon</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { marginTop: 6, fontSize: 14, fontWeight: '700', color: colors.primary },
  description: {
    marginTop: 12,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
});
