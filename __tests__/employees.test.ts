import {
  can,
  PERMISSION_LABEL,
  permissionsOf,
} from '../src/config/permissions';
import { ROLES } from '../src/config/roles';
import {
  branchName,
  BRANCHES,
  sortEmployees,
  validateEmployee,
} from '../src/employees/employees';
import type { Employee, NewEmployee } from '../src/employees/types';

const employee = (over: Partial<Employee> = {}): Employee => ({
  id: 'e1',
  name: 'Anil',
  phone: '9876543210',
  role: 'sales',
  branchId: 'main',
  active: true,
  createdAt: 1,
  ...over,
});

const input = (over: Partial<NewEmployee> = {}): NewEmployee => ({
  name: 'Meena',
  phone: '9123456780',
  role: 'warehouse',
  branchId: 'main',
  ...over,
});

describe('validateEmployee', () => {
  it('accepts a name and a 10-digit mobile number', () => {
    expect(validateEmployee(input(), [])).toEqual({});
  });

  it('requires a name and a full mobile number', () => {
    const errors = validateEmployee(input({ name: ' ', phone: '12345' }), []);
    expect(errors.name).toBeDefined();
    expect(errors.phone).toBeDefined();
    expect(validateEmployee(input({ phone: '' }), []).phone).toBeDefined();
  });

  it('refuses a mobile number another employee already has', () => {
    const errors = validateEmployee(input({ phone: '9876543210' }), [
      employee(),
    ]);
    expect(errors.phone).toMatch(/already exists/);
  });
});

describe('sortEmployees', () => {
  it('lists active employees first, then by name', () => {
    const sorted = sortEmployees([
      employee({ id: 'a', name: 'Zed', active: true }),
      employee({ id: 'b', name: 'Amit', active: false }),
      employee({ id: 'c', name: 'Bela', active: true }),
    ]);
    expect(sorted.map(e => e.id)).toEqual(['c', 'a', 'b']);
  });

  it('does not change the list it was given', () => {
    const list = [employee({ id: 'a', active: false }), employee({ id: 'b' })];
    sortEmployees(list);
    expect(list[0].id).toBe('a');
  });
});

describe('branches and roles', () => {
  it('offers real branches only, not "all"', () => {
    expect(BRANCHES.map(b => b.id)).toEqual(['main', 'unit2']);
    expect(branchName('unit2')).toBe('Unit 2');
    expect(branchName('nope')).toBe('Branch');
  });

  it('lets only the owner manage employees', () => {
    expect(can('owner', 'employees.manage')).toBe(true);
    expect(
      ROLES.filter(r => r !== 'owner').some(r => can(r, 'employees.manage')),
    ).toBe(false);
  });

  it('has a plain-language label for everything a role may do', () => {
    ROLES.forEach(role =>
      permissionsOf(role).forEach(p =>
        expect(PERMISSION_LABEL[p]).toBeTruthy(),
      ),
    );
  });
});
