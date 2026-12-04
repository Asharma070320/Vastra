import type { Tone } from '../../components/StatusBadge';
import type { JobStatus } from '../../production/types';

export const JOB_TONE: Record<JobStatus, Tone> = {
  open: 'warning',
  in_progress: 'warning',
  completed: 'success',
  received: 'success',
  cancelled: 'danger',
};
