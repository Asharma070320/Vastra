import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../auth/AuthContext';
import AppBar from '../../components/AppBar';
import Chip from '../../components/Chip';
import { LANGUAGES } from '../../i18n/translate';
import { useLanguage } from '../../i18n/store';
import { Card } from '../../components/FormBits';
import Icon from '../../components/Icon';
import ScreenSheet from '../../components/ScreenSheet';
import { brand } from '../../brand';
import { ROLE_LABEL } from '../../config/roles';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { MoreStackParamList } from '../../navigation/types';
import { useSettings } from '../../settings/store';
import {
  SERVER_CONNECTED,
  syncState,
  syncSummary,
  totalPending,
} from '../../sync/syncStatus';
import { usePending } from '../../sync/usePending';
import { colors } from '../../theme';
import pkg from '../../../package.json';

type Props = NativeStackScreenProps<MoreStackParamList, 'Settings'>;

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.info}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || '-'}</Text>
    </View>
  );
}

function NavItem({
  title,
  hint,
  onPress,
}: {
  title: string;
  hint: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.nav} onPress={onPress}>
      <View style={styles.navText}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.hint}>{hint}</Text>
      </View>
      <Icon name="chevron-right" size={20} color={colors.muted} />
    </Pressable>
  );
}

export default function SettingsScreen({ navigation }: Props) {
  const { phone } = useAuth();
  const { name, branch, role, can } = useWorkspace();
  const { settings } = useSettings();
  const pending = usePending();
  const { language, setLanguage, t } = useLanguage();

  return (
    <ScreenSheet
      header={
        <AppBar title={t('Settings')} onBack={() => navigation.goBack()} />
      }
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Info label="Business" value={name} />
          <Info label="Branch" value={branch} />
          <Info label="Your role" value={ROLE_LABEL[role]} />
          <Info label="Signed in as" value={phone ? `+91 ${phone}` : ''} />
        </Card>

        <Card style={styles.card}>
          <Text style={styles.label}>{t('Language')}</Text>
          <View style={styles.languages}>
            {LANGUAGES.map(item => (
              <Chip
                key={item.id}
                label={item.label}
                on={item.id === language}
                onPress={() => setLanguage(item.id)}
              />
            ))}
          </View>
          <Text style={styles.note}>
            Covers the tabs, More menu and Settings so far.
          </Text>
        </Card>

        {can('settings.manage') ? (
          <NavItem
            title={t('Business defaults')}
            hint={`GST ${settings.defaultGst}% · ${settings.creditDays} days credit`}
            onPress={() => navigation.navigate('BusinessDefaults')}
          />
        ) : null}
        <NavItem
          title={t('Change MPIN')}
          hint="Use a new 6-digit code to unlock the app"
          onPress={() => navigation.navigate('ChangeMpin')}
        />

        <NavItem
          title={t('Sync & updates')}
          hint={syncSummary(
            syncState(SERVER_CONNECTED, pending),
            totalPending(pending),
          )}
          onPress={() => navigation.navigate('SyncStatus')}
        />

        <Card style={styles.card}>
          <Info label="App" value={`${brand.name} ${brand.byline}`} />
          <Info label="Version" value={pkg.version} />
        </Card>
      </ScrollView>
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16, marginTop: 0 },
  info: { marginBottom: 12 },
  languages: { flexDirection: 'row', gap: 8, marginTop: 10 },
  note: { marginTop: 10, fontSize: 12, color: colors.muted },
  label: { fontSize: 12, color: colors.muted },
  value: { marginTop: 2, fontSize: 15, fontWeight: '600', color: colors.text },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  navText: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  hint: { marginTop: 2, fontSize: 13, color: colors.muted },
});
