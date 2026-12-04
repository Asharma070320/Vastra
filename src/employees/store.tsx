import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import type { Employee, NewEmployee } from './types';

const EMPLOYEES_KEY = 'vastra.employees.v1';

type EmployeesState = {
  ready: boolean;
  employees: Employee[];
  addEmployee: (input: NewEmployee) => Promise<Employee>;
  updateEmployee: (id: string, changes: NewEmployee) => Promise<void>;
  setActive: (id: string, active: boolean) => Promise<void>;
};

const [EmployeesContextProvider, useEmployees] =
  createRequiredContext<EmployeesState>('Employees');

export { useEmployees };

export function EmployeesProvider({ children }: { children: React.ReactNode }) {
  const { items, ready, update } = useStoredList<Employee>(EMPLOYEES_KEY);

  const addEmployee = useCallback(
    async (input: NewEmployee) => {
      const employee: Employee = {
        ...input,
        name: input.name.trim(),
        id: newId('e'),
        active: true,
        createdAt: Date.now(),
      };
      await update(current => [employee, ...current]);
      return employee;
    },
    [update],
  );

  const setActive = useCallback(
    (id: string, active: boolean) =>
      update(current => current.map(e => (e.id === id ? { ...e, active } : e))),
    [update],
  );

  const updateEmployee = useCallback(
    (id: string, changes: NewEmployee) =>
      update(current =>
        current.map(e =>
          e.id === id ? { ...e, ...changes, name: changes.name.trim() } : e,
        ),
      ),
    [update],
  );

  const value = useMemo(
    () => ({ ready, employees: items, addEmployee, updateEmployee, setActive }),
    [ready, items, addEmployee, updateEmployee, setActive],
  );

  return (
    <EmployeesContextProvider value={value}>
      {children}
    </EmployeesContextProvider>
  );
}
