import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import Chip from '../../components/Chip';
import ScreenSheet from '../../components/ScreenSheet';
import { STATUS_LABEL, STATUSES, statusOn } from '../../employees/attendance';
import { useAttendance } from '../../employees/attendanceStore';
import { sortEmployees } from '../../employees/employees';
import { useEmployees } from '../../employees/store';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { MoreStackParamList } from '../../navigation/types';
import { formatDisplayDate, toIsoDate } from '../../orders/dates';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'Attendance'>;

/** Today's attendance: one tap per employee. */
export default function AttendanceScreen({ navigation }: Props) {
  const { employees } = useEmployees();
  const { records, markDay } = useAttendance();
  const { can } = useWorkspace();
  const today = toIsoDate(new Date());
  const active = sortEmployees(employees).filter(e => e.active);
  const mayMark = can('employees.manage');

  return (
    <ScreenSheet
      header={
        <AppBar
          title={`Attendance · ${formatDisplayDate(today)}`}
          onBack={() => navigation.goBack()}
        />
      }
    >
      <FlatList
        data={active}
        keyExtractor={e => e.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No active employees</Text>
        }
        renderItem={({ item }) => {
          const current = statusOn(records, item.id, today);
          return (
            <View style={styles.row}>
              <Text style={styles.name}>{item.name}</Text>
              <View style={styles.chips}>
                {STATUSES.map(status => (
                  <Chip
                    key={status}
                    label={STATUS_LABEL[status]}
                    on={current === status}
                    onPress={() => {
                      if (mayMark) {
                        markDay(item.id, today, status);
                      }
                    }}
                  />
                ))}
              </View>
            </View>
          );
        }}
      />
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12, paddingBottom: 32 },
  row: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 32 },
});
