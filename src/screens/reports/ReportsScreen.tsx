import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import Icon from '../../components/Icon';
import ScreenSheet from '../../components/ScreenSheet';
import type { MoreStackParamList } from '../../navigation/types';
import { REPORTS } from '../../reports/reports';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'Reports'>;

export default function ReportsScreen({ navigation }: Props) {
  return (
    <ScreenSheet
      header={<AppBar title="Reports" onBack={() => navigation.goBack()} />}
    >
      <ScrollView contentContainerStyle={styles.content}>
        {REPORTS.map(report => (
          <Pressable
            key={report.kind}
            style={styles.row}
            onPress={() => navigation.navigate('Report', { kind: report.kind })}
          >
            <View style={styles.rowText}>
              <Text style={styles.title}>{report.title}</Text>
              <Text style={styles.hint}>{report.hint}</Text>
            </View>
            <Icon name="chevron-right" size={20} color={colors.muted} />
          </Pressable>
        ))}
      </ScrollView>
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  rowText: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  hint: { marginTop: 2, fontSize: 13, color: colors.muted },
});
