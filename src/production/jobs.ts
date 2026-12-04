import type { Permission } from '../config/permissions';
import type {
  JobAction,
  JobSlip,
  JobStatus,
  NewProgress,
  ProgressEntry,
} from './types';

export const JOB_TYPES = [
  'Cutting',
  'Stitching',
  'Embroidery',
  'Dyeing',
  'Finishing',
] as const;

export const STATUS_LABEL: Record<JobStatus, string> = {
  open: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed',
  received: 'Received in stock',
  cancelled: 'Cancelled',
};

export const ACTION_LABEL: Record<JobAction, string> = {
  start: 'Start job',
  cancel: 'Cancel job',
  receive: 'Receive into stock',
};

const ACTION_RESULT: Record<JobAction, JobStatus> = {
  start: 'in_progress',
  cancel: 'cancelled',
  receive: 'received',
};

const ACTION_PERMISSION: Record<JobAction, Permission> = {
  start: 'production.update',
  cancel: 'production.create',
  receive: 'production.receive',
};

const ACTIONS_BY_STATUS: Record<JobStatus, JobAction[]> = {
  open: ['start', 'cancel'],
  in_progress: ['cancel'],
  completed: ['receive'],
  received: [],
  cancelled: [],
};

/** What this user may do to a job in this status. */
export function availableActions(
  status: JobStatus,
  can: (permission: Permission) => boolean,
): JobAction[] {
  return ACTIONS_BY_STATUS[status].filter(action =>
    can(ACTION_PERMISSION[action]),
  );
}

/** Output can be reported while the karigar still has work to do. */
export function canRecordProgress(
  status: JobStatus,
  can: (permission: Permission) => boolean,
): boolean {
  return (
    (status === 'open' || status === 'in_progress') && can('production.update')
  );
}

export type JobTotals = {
  done: number;
  rejected: number;
  rework: number;
  /** Still with the karigar: ordered minus good and rejected pieces. */
  pending: number;
};

export function jobTotals(job: JobSlip): JobTotals {
  const sum = (key: 'done' | 'rejected' | 'rework') =>
    job.progress.reduce((total, entry) => total + entry[key], 0);
  const done = sum('done');
  const rejected = sum('rejected');
  return {
    done,
    rejected,
    rework: sum('rework'),
    pending: Math.max(0, job.qty - done - rejected),
  };
}

/** Returns the job after the action, or the same job if it is not allowed. */
export function applyAction(
  job: JobSlip,
  action: JobAction,
  now: number,
): JobSlip {
  if (!ACTIONS_BY_STATUS[job.status].includes(action)) {
    return job;
  }
  const status = ACTION_RESULT[action];
  return { ...job, status, timeline: [...job.timeline, { status, at: now }] };
}

/** Why a progress report cannot be saved, or null when it is fine. */
export function validateProgress(
  job: JobSlip,
  input: Pick<NewProgress, 'done' | 'rejected' | 'rework'>,
): string | null {
  const counts = [input.done, input.rejected, input.rework];
  if (counts.some(n => !Number.isInteger(n) || n < 0)) {
    return 'Use whole numbers, zero or more';
  }
  if (counts.every(n => n === 0)) {
    return 'Enter at least one quantity';
  }
  const { pending } = jobTotals(job);
  if (input.done + input.rejected > pending) {
    return `Only ${pending} pieces are still pending`;
  }
  if (input.rework > pending) {
    return `Rework cannot be more than the ${pending} pending`;
  }
  return null;
}

/**
 * Adds a progress report. The job moves to in progress on the first report
 * and to completed once nothing is pending.
 */
export function addProgress(
  job: JobSlip,
  entry: ProgressEntry,
  now: number,
): JobSlip {
  if (job.status !== 'open' && job.status !== 'in_progress') {
    return job;
  }
  let next: JobSlip = { ...job, progress: [entry, ...job.progress] };
  const move = (status: JobStatus) => {
    next = {
      ...next,
      status,
      timeline: [...next.timeline, { status, at: now }],
    };
  };
  if (job.status === 'open') {
    move('in_progress');
  }
  if (jobTotals(next).pending === 0) {
    move('completed');
  }
  return next;
}

/** Past its due date and still not finished. */
export function isOverdue(job: JobSlip, todayIso: string): boolean {
  return (
    !!job.dueDate &&
    job.dueDate < todayIso &&
    (job.status === 'open' || job.status === 'in_progress')
  );
}

export type KarigarSummary = {
  /** Pieces currently with the karigar. */
  holding: number;
  activeJobs: number;
  /** Finished pieces times the job rate, across all non-cancelled jobs. */
  earned: number;
};

export function karigarSummary(
  jobs: readonly JobSlip[],
  karigarId: string,
): KarigarSummary {
  const summary: KarigarSummary = { holding: 0, activeJobs: 0, earned: 0 };
  for (const job of jobs) {
    if (job.karigarId !== karigarId || job.status === 'cancelled') {
      continue;
    }
    const totals = jobTotals(job);
    summary.earned += totals.done * job.rate;
    if (job.status === 'in_progress') {
      summary.holding += totals.pending;
    }
    if (job.status === 'open' || job.status === 'in_progress') {
      summary.activeJobs += 1;
    }
  }
  return summary;
}

export type JobGroup = 'all' | 'open' | 'in_progress' | 'done' | 'overdue';

export const JOB_GROUPS: { id: JobGroup; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Not started' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'done', label: 'Done' },
];

export function inGroup(
  job: JobSlip,
  group: JobGroup,
  todayIso: string,
): boolean {
  switch (group) {
    case 'all':
      return true;
    case 'open':
    case 'in_progress':
      return job.status === group;
    case 'done':
      return job.status === 'completed' || job.status === 'received';
    case 'overdue':
      return isOverdue(job, todayIso);
  }
}

/** "JS-1001" for the first job, then one more than the highest so far. */
export function nextJobNumber(jobs: readonly JobSlip[]): string {
  const highest = jobs.reduce((max, job) => {
    const n = Number(job.number.replace(/^JS-/, ''));
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 1000);
  return `JS-${highest + 1}`;
}
