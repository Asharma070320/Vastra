import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import { Card } from '../../components/FormBits';
import ScreenSheet from '../../components/ScreenSheet';
import type { MoreStackParamList } from '../../navigation/types';
import { fetchUpdateInfo, updateState } from '../../sync/appUpdate';
import {
  SERVER_CONNECTED,
  syncState,
  syncSummary,
  totalPending,
} from '../../sync/syncStatus';
import { usePending } from '../../sync/usePending';
import { colors } from '../../theme';
import pkg from '../../../package.json';

type Props = NativeStackScreenProps<MoreStackParamList, 'SyncStatus'>;

const UPDATE_TEXT = {
  current: 'You have the latest version',
  available: 'A newer version is available',
  required: 'Please update the app to keep using it',
} as const;

export default function SyncStatusScreen({ navigation }: Props) {
  const rows = usePending();
  const pending = totalPending(rows);
  const state = syncState(SERVER_CONNECTED, rows);
  const update = updateState(pkg.version, fetchUpdateInfo(pkg.version));

  return (
    <ScreenSheet
      header={
        <AppBar title="Sync & updates" onBack={() => navigation.goBack()} />
      }
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Text style={styles.caption}>Sync status</Text>
          <Text style={styles.big}>{syncSummary(state, pending)}</Text>
          <Text style={styles.meta}>Last synced: never</Text>
          {!SERVER_CONNECTED ? (
            <Text style={styles.meta}>
              The server is not connected yet. Your work is safe on this phone
              and will upload once it is.
            </Text>
          ) : null}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.heading}>Waiting to upload</Text>
          {rows.map(row => (
            <View key={row.label} style={styles.row}>
              <Text style={styles.label}>{row.label}</Text>
              <Text style={styles.value}>{row.count}</Text>
            </View>
          ))}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.caption}>App version {pkg.version}</Text>
          <Text style={styles.big}>{UPDATE_TEXT[update]}</Text>
        </Card>
      </ScrollView>
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16, marginTop: 0 },
  caption: { fontSize: 12, color: colors.muted },
  big: { marginTop: 4, fontSize: 18, fontWeight: '800', color: colors.text },
  meta: { marginTop: 8, fontSize: 13, color: colors.muted },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  label: { fontSize: 15, color: colors.text },
  value: { fontSize: 15, fontWeight: '700', color: colors.text },
});
