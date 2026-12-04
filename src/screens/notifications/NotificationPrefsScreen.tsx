import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import { Card } from '../../components/FormBits';
import ScreenSheet from '../../components/ScreenSheet';
import type { MoreStackParamList } from '../../navigation/types';
import { CATEGORIES } from '../../notifications/notifications';
import { useNotifications } from '../../notifications/store';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'NotificationPrefs'>;

export default function NotificationPrefsScreen({ navigation }: Props) {
  const { prefs, setPref } = useNotifications();

  return (
    <ScreenSheet
      header={<AppBar title="Preferences" onBack={() => navigation.goBack()} />}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          {CATEGORIES.map(category => (
            <View key={category.id} style={styles.row}>
              <View style={styles.text}>
                <Text style={styles.label}>{category.label}</Text>
                <Text style={styles.hint}>{category.hint}</Text>
              </View>
              <Switch
                value={prefs[category.id]}
                onValueChange={on => setPref(category.id, on)}
                trackColor={{
                  false: colors.border,
                  true: colors.primaryDisabled,
                }}
                thumbColor={prefs[category.id] ? colors.primary : colors.muted}
                accessibilityLabel={category.label}
              />
            </View>
          ))}
        </Card>
        <Text style={styles.footnote}>
          These alerts appear inside the app. Push notifications need the server
          and are not set up yet.
        </Text>
      </ScrollView>
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16, marginTop: 0 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  text: { flex: 1 },
  label: { fontSize: 15, fontWeight: '700', color: colors.text },
  hint: { marginTop: 2, fontSize: 13, color: colors.muted },
  footnote: { fontSize: 13, color: colors.muted, textAlign: 'center' },
});
