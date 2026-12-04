import { can } from '../src/config/permissions';
import {
  addProgress,
  applyAction,
  availableActions,
  canRecordProgress,
  inGroup,
  isOverdue,
  jobTotals,
  karigarSummary,
  nextJobNumber,
  validateProgress,
} from '../src/production/jobs';
import {
  EMPTY_JOB_FORM,
  toNewJob,
  validateJob,
  validateKarigar,
} from '../src/production/forms';
import type { JobSlip, ProgressEntry } from '../src/production/types';

const job = (overrides: Partial<JobSlip> = {}): JobSlip => ({
  id: 'j1',
  number: 'JS-1001',
  designId: 'd1',
  designName: 'DES-1',
  karigarId: 'k1',
  karigarName: 'Ramesh',
  jobType: 'Stitching',
  qty: 10,
  rate: 50,
  dueDate: '',
  instructions: '',
  materials: '',
  status: 'open',
  progress: [],
  timeline: [{ status: 'open', at: 1 }],
  createdAt: 1,
  ...overrides,
});

const entry = (
  done: number,
  rejected = 0,
  rework = 0,
  id = 'p',
): ProgressEntry => ({ id, at: 5, done, rejected, rework, remarks: '' });

describe('job progress', () => {
  it('counts good, rejected and rework pieces and what is pending', () => {
    const j = job({ progress: [entry(4, 1, 2, 'a'), entry(3, 0, 0, 'b')] });
    expect(jobTotals(j)).toEqual({
      done: 7,
      rejected: 1,
      rework: 2,
      pending: 2,
    });
  });

  it('starts the job on the first report and completes it at zero pending', () => {
    const first = addProgress(job(), entry(4), 10);
    expect(first.status).toBe('in_progress');
    const last = addProgress(first, entry(5, 1), 20);
    expect(last.status).toBe('completed');
    expect(last.timeline.map(t => t.status)).toEqual([
      'open',
      'in_progress',
      'completed',
    ]);
  });

  it('completes straight away when one report covers everything', () => {
    expect(addProgress(job(), entry(10), 10).status).toBe('completed');
  });

  it('ignores reports on a job that is finished or cancelled', () => {
    const closed = job({ status: 'cancelled' });
    expect(addProgress(closed, entry(1), 10)).toBe(closed);
  });

  it('will not accept more than is pending, or nothing at all', () => {
    const j = job({ progress: [entry(8)] });
    expect(validateProgress(j, { done: 3, rejected: 0, rework: 0 })).toMatch(
      /2 pieces/,
    );
    expect(validateProgress(j, { done: 1, rejected: 1, rework: 0 })).toBeNull();
    expect(
      validateProgress(j, { done: 0, rejected: 0, rework: 0 }),
    ).not.toBeNull();
    expect(
      validateProgress(j, { done: -1, rejected: 0, rework: 0 }),
    ).not.toBeNull();
    expect(
      validateProgress(j, { done: 1.5, rejected: 0, rework: 0 }),
    ).not.toBeNull();
  });
});

describe('job workflow', () => {
  const owner = (p: Parameters<typeof can>[1]) => can('owner', p);

  it('offers start and cancel on an open job', () => {
    expect(availableActions('open', owner)).toEqual(['start', 'cancel']);
  });

  it('offers receive only on a completed job, and only to those who may', () => {
    expect(availableActions('completed', owner)).toEqual(['receive']);
    const production = (p: Parameters<typeof can>[1]) => can('production', p);
    expect(availableActions('completed', production)).toEqual([]);
    const warehouse = (p: Parameters<typeof can>[1]) => can('warehouse', p);
    expect(availableActions('completed', warehouse)).toEqual(['receive']);
  });

  it('moves the status and records it', () => {
    const next = applyAction(job(), 'start', 9);
    expect(next.status).toBe('in_progress');
    expect(next.timeline[1]).toEqual({ status: 'in_progress', at: 9 });
  });

  it('ignores an action that does not fit the status', () => {
    const open = job();
    expect(applyAction(open, 'receive', 9)).toBe(open);
  });

  it('lets only people with the update right report output', () => {
    expect(canRecordProgress('in_progress', owner)).toBe(true);
    expect(canRecordProgress('completed', owner)).toBe(false);
    const sales = (p: Parameters<typeof can>[1]) => can('sales', p);
    expect(canRecordProgress('open', sales)).toBe(false);
  });
});

describe('overdue and filters', () => {
  it('is overdue only when unfinished and past the due date', () => {
    expect(isOverdue(job({ dueDate: '2026-12-01' }), '2026-12-04')).toBe(true);
    expect(isOverdue(job({ dueDate: '2026-12-04' }), '2026-12-04')).toBe(false);
    expect(isOverdue(job({ dueDate: '' }), '2026-12-04')).toBe(false);
    expect(
      isOverdue(
        job({ dueDate: '2026-12-01', status: 'completed' }),
        '2026-12-04',
      ),
    ).toBe(false);
  });

  it('groups jobs for the filter chips', () => {
    const today = '2026-12-04';
    expect(inGroup(job({ status: 'received' }), 'done', today)).toBe(true);
    expect(inGroup(job(), 'open', today)).toBe(true);
    expect(inGroup(job(), 'in_progress', today)).toBe(false);
    expect(inGroup(job({ dueDate: '2026-01-01' }), 'overdue', today)).toBe(
      true,
    );
  });
});

describe('karigarSummary', () => {
  it('adds up pieces held, active jobs and earnings, ignoring cancelled jobs', () => {
    const jobs = [
      job({ id: 'a', status: 'in_progress', progress: [entry(4)] }),
      job({ id: 'b', status: 'open' }),
      job({ id: 'c', status: 'cancelled', progress: [entry(9)] }),
      job({ id: 'd', karigarId: 'k2', status: 'in_progress' }),
    ];
    expect(karigarSummary(jobs, 'k1')).toEqual({
      holding: 6,
      activeJobs: 2,
      earned: 200,
    });
  });
});

describe('job numbers', () => {
  it('starts at JS-1001 and continues after the highest', () => {
    expect(nextJobNumber([])).toBe('JS-1001');
    expect(nextJobNumber([job({ number: 'JS-1007' })])).toBe('JS-1008');
  });
});

describe('forms', () => {
  const today = new Date(2026, 11, 4);
  const design = { id: 'd1', name: 'DES-1' } as never;
  const karigar = { id: 'k1', name: 'Ramesh' } as never;
  const form = { ...EMPTY_JOB_FORM, design, karigar, qty: '20' };

  it('needs a design, a karigar and a whole-number quantity', () => {
    const errors = validateJob(EMPTY_JOB_FORM, today);
    expect(errors.design).toBeDefined();
    expect(errors.karigar).toBeDefined();
    expect(errors.qty).toBeDefined();
    expect(validateJob(form, today)).toEqual({});
    expect(validateJob({ ...form, qty: '2.5' }, today).qty).toBeDefined();
  });

  it('checks the due date only when one is typed', () => {
    expect(
      validateJob({ ...form, dueText: 'soon' }, today).dueDate,
    ).toBeDefined();
    expect(validateJob({ ...form, dueText: '25/12/2026' }, today)).toEqual({});
  });

  it('builds the job to save', () => {
    expect(
      toNewJob(
        { ...form, rate: '45', dueText: '25/12/2026', materials: ' cloth ' },
        today,
      ),
    ).toMatchObject({
      designId: 'd1',
      karigarId: 'k1',
      qty: 20,
      rate: 45,
      dueDate: '2026-12-25',
      materials: 'cloth',
    });
  });

  it('validates a karigar', () => {
    const base = { name: 'Ramesh', phone: '', skill: '' };
    expect(validateKarigar(base)).toEqual({});
    expect(validateKarigar({ ...base, name: ' ' }).name).toBeDefined();
    expect(validateKarigar({ ...base, phone: '123' }).phone).toBeDefined();
  });
});
