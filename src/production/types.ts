export type Karigar = {
  id: string;
  name: string;
  phone: string;
  /** What they mainly do, e.g. "Embroidery". */
  skill: string;
  createdAt: number;
};

/** What the form supplies; the store adds `id` and `createdAt`. */
export type NewKarigar = Omit<Karigar, 'id' | 'createdAt'>;

export type JobStatus =
  | 'open'
  | 'in_progress'
  | 'completed'
  | 'received'
  | 'cancelled';

export type JobAction = 'start' | 'cancel' | 'receive';

/** One report of work finished by the karigar. */
export type ProgressEntry = {
  id: string;
  at: number;
  /** Good pieces completed. */
  done: number;
  /** Pieces that failed and will not be fixed. */
  rejected: number;
  /** Pieces sent back to be redone; they stay pending. */
  rework: number;
  remarks: string;
};

export type NewProgress = Pick<
  ProgressEntry,
  'done' | 'rejected' | 'rework' | 'remarks'
>;

export type JobTimelineEntry = { status: JobStatus; at: number };

export type JobSlip = {
  id: string;
  number: string;
  designId: string;
  designName: string;
  karigarId: string;
  karigarName: string;
  jobType: string;
  qty: number;
  /** Payment per finished piece. */
  rate: number;
  /** ISO date, or empty. */
  dueDate: string;
  instructions: string;
  /** Materials given to the karigar, as free text for now. */
  materials: string;
  status: JobStatus;
  progress: ProgressEntry[];
  timeline: JobTimelineEntry[];
  createdAt: number;
};

export type NewJobSlip = Pick<
  JobSlip,
  | 'designId'
  | 'designName'
  | 'karigarId'
  | 'karigarName'
  | 'jobType'
  | 'qty'
  | 'rate'
  | 'dueDate'
  | 'instructions'
  | 'materials'
>;
