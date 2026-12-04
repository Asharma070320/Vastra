import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import type { MoreStackParamList } from '../../navigation/types';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'Module'>;

/** Stand-in page for a More-menu module that is not built yet. */
export default function ModuleScreen({ navigation, route }: Props) {
  const { title } = route.params;
  return (
    <View style={styles.screen}>
      <AppBar title={title} onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <Text style={styles.sub}>Coming soon</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sub: { fontSize: 16, fontWeight: '700', color: colors.primary },
});
