import {
  daysInMonth,
  earnedSalary,
  mark,
  statusOn,
  summaryFor,
} from '../src/employees/attendance';
import { validateEmployee } from '../src/employees/employees';
import type { AttendanceRecord, Employee } from '../src/employees/types';

describe('attendance', () => {
  it('marks a day and replaces an earlier mark', () => {
    let r: AttendanceRecord[] = mark([], 'e1', '2026-12-01', 'present');
    r = mark(r, 'e1', '2026-12-01', 'absent');
    expect(r).toHaveLength(1);
    expect(statusOn(r, 'e1', '2026-12-01')).toBe('absent');
  });

  it('clears a day when the same status is tapped again', () => {
    const r = mark(
      mark([], 'e1', '2026-12-01', 'half'),
      'e1',
      '2026-12-01',
      'half',
    );
    expect(r).toEqual([]);
  });

  it('counts a month, with half days as half', () => {
    let r: AttendanceRecord[] = [];
    r = mark(r, 'e1', '2026-12-01', 'present');
    r = mark(r, 'e1', '2026-12-02', 'present');
    r = mark(r, 'e1', '2026-12-03', 'half');
    r = mark(r, 'e1', '2026-12-04', 'absent');
    r = mark(r, 'e1', '2026-11-30', 'present');
    r = mark(r, 'e2', '2026-12-01', 'present');
    expect(summaryFor(r, 'e1', '2026-12')).toEqual({
      present: 2,
      half: 1,
      absent: 1,
      paidDays: 2.5,
    });
  });

  it('knows the days in a month', () => {
    expect(daysInMonth('2026-12')).toBe(31);
    expect(daysInMonth('2028-02')).toBe(29);
  });

  it('earns a day of pay per paid day', () => {
    const summary = { present: 2, half: 1, absent: 0, paidDays: 2.5 };
    expect(earnedSalary(31000, summary, '2026-12')).toBe(2500);
    expect(earnedSalary(0, summary, '2026-12')).toBe(0);
  });
});

describe('editing an employee', () => {
  const me = { id: 'e1', phone: '9876543210' } as Employee;
  const input = {
    name: 'A',
    phone: '9876543210',
    role: 'sales',
    branchId: 'main',
  } as const;

  it('does not treat their own number as a clash', () => {
    expect(validateEmployee(input, [me], 'e1')).toEqual({});
    expect(validateEmployee(input, [me]).phone).toBeDefined();
  });

  it('rejects a negative salary', () => {
    expect(
      validateEmployee({ ...input, monthlySalary: -5 }, [], undefined).salary,
    ).toBeDefined();
  });
});
