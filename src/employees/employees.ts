import { SAMPLE_BRANCHES } from '../dashboard/sampleApi';
import type { Employee, NewEmployee } from './types';

export const BRANCHES = SAMPLE_BRANCHES.filter(b => b.id !== 'all');

export const branchName = (id: string) =>
  BRANCHES.find(b => b.id === id)?.label ?? 'Branch';

export type EmployeeErrors = Partial<
  Record<'name' | 'phone' | 'salary', string>
>;

/**
 * What is wrong with the form, by field. The mobile number is required and
 * unique among employees, as it will be their sign-in later.
 */
export function validateEmployee(
  input: NewEmployee,
  existing: Employee[],
  /** The employee being edited, whose own number is not a clash. */
  editingId?: string,
): EmployeeErrors {
  const errors: EmployeeErrors = {};
  if (!input.name.trim()) {
    errors.name = 'Employee name is required';
  }
  if (input.monthlySalary !== undefined && !(input.monthlySalary >= 0)) {
    errors.salary = 'Enter the salary as a number';
  }
  if (!/^\d{10}$/.test(input.phone)) {
    errors.phone = 'Enter a 10-digit mobile number';
  } else if (
    existing.some(e => e.phone === input.phone && e.id !== editingId)
  ) {
    errors.phone = 'An employee with this number already exists';
  }
  return errors;
}

/** Active employees first, then by name. */
export function sortEmployees(employees: Employee[]): Employee[] {
  return [...employees].sort(
    (a, b) =>
      Number(b.active) - Number(a.active) || a.name.localeCompare(b.name),
  );
}
