import React, { useMemo } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PersonList from '../../components/PersonList';
import { ROLE_LABEL } from '../../config/roles';
import { branchName, sortEmployees } from '../../employees/employees';
import { useEmployees } from '../../employees/store';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { MoreStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<MoreStackParamList, 'Employees'>;

export default function EmployeesScreen({ navigation }: Props) {
  const { employees, ready } = useEmployees();
  const { can } = useWorkspace();
  const items = useMemo(
    () =>
      sortEmployees(employees).map(e => ({
        id: e.id,
        name: e.name,
        sub: [
          ROLE_LABEL[e.role],
          branchName(e.branchId),
          e.active ? '' : 'Inactive',
        ]
          .filter(Boolean)
          .join(' · '),
      })),
    [employees],
  );

  return (
    <PersonList
      title="Employees"
      onBack={() => navigation.goBack()}
      items={items}
      ready={ready}
      noun="employee"
      searchPlaceholder="Search by name, role or branch"
      onSelect={id => navigation.navigate('EmployeeDetail', { employeeId: id })}
      headerAction={{
        label: 'ATTENDANCE',
        onPress: () => navigation.navigate('Attendance'),
      }}
      onAdd={
        can('employees.manage')
          ? () => navigation.navigate('AddEmployee')
          : undefined
      }
    />
  );
}
