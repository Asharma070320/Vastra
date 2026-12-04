import type { Role } from '../config/roles';

export type Employee = {
  id: string;
  name: string;
  phone: string;
  role: Role;
  /** Branch id, e.g. "main". */
  branchId: string;
  /** Inactive employees stay on record but are no longer shown as working. */
  active: boolean;
  createdAt: number;
};

export type NewEmployee = Omit<Employee, 'id' | 'createdAt' | 'active'>;
