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
  /** Rupees a month; blank when not set. */
  monthlySalary?: number;
  createdAt: number;
};

export type NewEmployee = Omit<Employee, 'id' | 'createdAt' | 'active'>;

export type AttendanceStatus = 'present' | 'half' | 'absent';

/** One employee's attendance on one day. */
export type AttendanceRecord = {
  employeeId: string;
  /** "YYYY-MM-DD". */
  date: string;
  status: AttendanceStatus;
};
