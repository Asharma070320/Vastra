import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import AppBarAction from '../../components/AppBarAction';
import ContactCard from '../../components/ContactCard';
import { Card } from '../../components/FormBits';
import StatusBadge from '../../components/StatusBadge';
import { PERMISSION_LABEL, permissionsOf } from '../../config/permissions';
import { ROLE_LABEL } from '../../config/roles';
import { earnedSalary, monthOf, summaryFor } from '../../employees/attendance';
import { useAttendance } from '../../employees/attendanceStore';
import { branchName } from '../../employees/employees';
import { useEmployees } from '../../employees/store';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { MoreStackParamList } from '../../navigation/types';
import { toIsoDate } from '../../orders/dates';
import { colors } from '../../theme';
import { formatMoney } from '../../utils/format';

type Props = NativeStackScreenProps<MoreStackParamList, 'EmployeeDetail'>;

export default function EmployeeDetailScreen({ navigation, route }: Props) {
  const { employees, setActive } = useEmployees();
  const { can } = useWorkspace();
  const { records } = useAttendance();
  const employee = employees.find(e => e.id === route.params.employeeId);

  if (!employee) {
    return (
      <View style={styles.screen}>
        <AppBar title="Employee" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const month = monthOf(toIsoDate(new Date()));
  const summary = summaryFor(records, employee.id, month);
  const earned = earnedSalary(employee.monthlySalary ?? 0, summary, month);

  const toggle = () => {
    const next = !employee.active;
    const run = () =>
      setActive(employee.id, next).catch(() =>
        Alert.alert(
          'Could not update',
          'Something went wrong. Please try again.',
        ),
      );
    if (next) {
      run();
      return;
    }
    Alert.alert(
      'Deactivate employee?',
      `${employee.name} stays on record but is marked inactive.`,
      [
        { text: 'Keep active', style: 'cancel' },
        { text: 'Deactivate', style: 'destructive', onPress: run },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={employee.name}
        onBack={() => navigation.goBack()}
        right={
          can('employees.manage') ? (
            <AppBarAction
              label="EDIT"
              onPress={() =>
                navigation.navigate('AddEmployee', { employeeId: employee.id })
              }
            />
          ) : undefined
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <StatusBadge
            label={employee.active ? 'Active' : 'Inactive'}
            tone={employee.active ? 'success' : 'neutral'}
          />
          <Text style={styles.role}>{ROLE_LABEL[employee.role]}</Text>
          <Text style={styles.meta}>{branchName(employee.branchId)}</Text>
        </Card>

        <ContactCard
          contact={{ phone: employee.phone, city: '', gstin: '', address: '' }}
          only="phone"
        />

        <Card style={styles.card}>
          <Text style={styles.heading}>This month</Text>
          <Text style={styles.permission}>
            Present {summary.present} · Half days {summary.half} · Absent{' '}
            {summary.absent}
          </Text>
          {employee.monthlySalary ? (
            <>
              <Text style={styles.permission}>
                Monthly salary {formatMoney(employee.monthlySalary)}
              </Text>
              <Text style={styles.earned}>
                Earned so far {formatMoney(earned)}
              </Text>
            </>
          ) : (
            <Text style={styles.meta}>No salary set. Use EDIT to add one.</Text>
          )}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.heading}>{ROLE_LABEL[employee.role]} access</Text>
          {permissionsOf(employee.role).map(permission => (
            <Text key={permission} style={styles.permission}>
              • {PERMISSION_LABEL[permission]}
            </Text>
          ))}
        </Card>
      </ScrollView>

      {can('employees.manage') ? (
        <View style={styles.actions}>
          <Pressable
            style={[
              styles.action,
              employee.active ? styles.outline : styles.primary,
            ]}
            onPress={toggle}
          >
            <Text
              style={employee.active ? styles.outlineText : styles.primaryText}
            >
              {employee.active ? 'DEACTIVATE' : 'REACTIVATE'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 12, padding: 16, marginTop: 0 },
  role: { marginTop: 10, fontSize: 18, fontWeight: '800', color: colors.text },
  meta: { marginTop: 2, fontSize: 13, color: colors.muted },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 6,
  },
  earned: { marginTop: 6, fontSize: 16, fontWeight: '800', color: colors.text },
  permission: { marginTop: 6, fontSize: 14, color: colors.text },
  actions: {
    padding: 12,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  action: {
    height: 46,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primary },
  outline: { borderWidth: 1.5, borderColor: colors.error },
  primaryText: { color: colors.onPrimary, fontWeight: '800', fontSize: 13 },
  outlineText: { color: colors.error, fontWeight: '800', fontSize: 13 },
});
