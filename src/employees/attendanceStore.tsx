import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { createRequiredContext } from '../utils/createRequiredContext';
import { mark } from './attendance';
import type { AttendanceRecord, AttendanceStatus } from './types';

const ATTENDANCE_KEY = 'vastra.attendance.v1';

type AttendanceState = {
  ready: boolean;
  records: AttendanceRecord[];
  /** Sets the day's status, or clears it when it is already that status. */
  markDay: (
    employeeId: string,
    date: string,
    status: AttendanceStatus,
  ) => Promise<void>;
};

const [AttendanceContextProvider, useAttendance] =
  createRequiredContext<AttendanceState>('Attendance');

export { useAttendance };

export function AttendanceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { items, ready, update } =
    useStoredList<AttendanceRecord>(ATTENDANCE_KEY);

  const markDay = useCallback(
    (employeeId: string, date: string, status: AttendanceStatus) =>
      update(current => mark(current, employeeId, date, status)),
    [update],
  );

  const value = useMemo(
    () => ({ ready, records: items, markDay }),
    [ready, items, markDay],
  );

  return (
    <AttendanceContextProvider value={value}>
      {children}
    </AttendanceContextProvider>
  );
}
