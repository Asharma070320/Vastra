import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import Chip from '../../components/Chip';
import { Field } from '../../components/FormBits';
import { ROLE_LABEL, ROLES } from '../../config/roles';
import {
  BRANCHES,
  EmployeeErrors,
  validateEmployee,
} from '../../employees/employees';
import { useEmployees } from '../../employees/store';
import type { NewEmployee } from '../../employees/types';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import { colors } from '../../theme';
import { decimalOnly, digitsOnly } from '../../utils/input';

const EMPTY: NewEmployee = {
  name: '',
  phone: '',
  role: 'sales',
  branchId: BRANCHES[0].id,
};

export default function AddEmployeeScreen() {
  const navigation = useNavigation();
  const employeeId = (useRoute().params as { employeeId?: string } | undefined)
    ?.employeeId;
  const { employees, addEmployee, updateEmployee } = useEmployees();
  const existing = employees.find(e => e.id === employeeId);
  const [form, setForm] = useState<NewEmployee>(() =>
    existing
      ? {
          name: existing.name,
          phone: existing.phone,
          role: existing.role,
          branchId: existing.branchId,
        }
      : EMPTY,
  );
  const [salary, setSalary] = useState(
    existing?.monthlySalary ? String(existing.monthlySalary) : '',
  );
  const [errors, setErrors] = useState<EmployeeErrors>({});

  const dirty = existing
    ? form.name !== existing.name ||
      form.phone !== existing.phone ||
      form.role !== existing.role ||
      form.branchId !== existing.branchId ||
      salary !== (existing.monthlySalary ? String(existing.monthlySalary) : '')
    : !!(form.name || form.phone || salary);
  const allowLeaving = useDiscardGuard(dirty, 'Discard employee?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const set = <K extends keyof NewEmployee>(key: K, value: NewEmployee[K]) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
  };

  const save = () => {
    const input = {
      ...form,
      name: form.name.trim(),
      monthlySalary: salary ? Number(salary) : undefined,
    };
    const found = validateEmployee(input, employees, existing?.id);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() =>
      existing ? updateEmployee(existing.id, input) : addEmployee(input),
    );
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={existing ? 'Edit Employee' : 'Add Employee'}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.form}
      >
        <Field
          label="Employee Name"
          required
          value={form.name}
          onChangeText={text => set('name', text)}
          error={errors.name}
        />
        <Field
          label="Mobile Number"
          required
          value={form.phone}
          onChangeText={text => set('phone', digitsOnly(text).slice(0, 10))}
          keyboardType="number-pad"
          error={errors.phone}
        />

        <Field
          label="Monthly salary (optional)"
          value={salary}
          onChangeText={text => {
            setSalary(decimalOnly(text));
            setErrors(c => ({ ...c, salary: undefined }));
          }}
          keyboardType="decimal-pad"
          error={errors.salary}
        />

        <Text style={styles.heading}>Role</Text>
        <View style={styles.chips}>
          {ROLES.map(role => (
            <Chip
              key={role}
              label={ROLE_LABEL[role]}
              on={form.role === role}
              onPress={() => set('role', role)}
            />
          ))}
        </View>

        <Text style={styles.heading}>Branch</Text>
        <View style={styles.chips}>
          {BRANCHES.map(branch => (
            <Chip
              key={branch.id}
              label={branch.label}
              on={form.branchId === branch.id}
              onPress={() => set('branchId', branch.id)}
            />
          ))}
        </View>
      </ScrollView>
      <BottomButton
        label={
          saving ? 'SAVING...' : existing ? 'SAVE CHANGES' : 'SAVE EMPLOYEE'
        }
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  form: { padding: 16, paddingTop: 24 },
  heading: {
    marginTop: 20,
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
});
