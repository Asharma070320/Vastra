import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { useInventory } from '../inventory/store';
import { WAREHOUSES } from '../inventory/warehouses';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import { addProgress, applyAction, jobTotals, nextJobNumber } from './jobs';
import type {
  JobAction,
  JobSlip,
  Karigar,
  NewJobSlip,
  NewKarigar,
  NewProgress,
} from './types';

const KARIGARS_KEY = 'vastra.karigars.v1';
const JOBS_KEY = 'vastra.jobs.v1';

type ProductionState = {
  ready: boolean;
  karigars: Karigar[];
  jobs: JobSlip[];
  addKarigar: (karigar: NewKarigar) => Promise<Karigar>;
  createJob: (job: NewJobSlip) => Promise<JobSlip>;
  runAction: (jobId: string, action: JobAction) => Promise<void>;
  recordProgress: (jobId: string, progress: NewProgress) => Promise<void>;
};

const [ProductionContextProvider, useProduction] =
  createRequiredContext<ProductionState>('Production');

export { useProduction };

export function ProductionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { record: recordStock } = useInventory();
  const karigarList = useStoredList<Karigar>(KARIGARS_KEY);
  const jobList = useStoredList<JobSlip>(JOBS_KEY);
  const updateKarigars = karigarList.update;
  const updateJobs = jobList.update;
  const jobs = jobList.items;

  const addKarigar = useCallback(
    async (input: NewKarigar) => {
      const karigar: Karigar = {
        ...input,
        name: input.name.trim(),
        id: newId('k'),
        createdAt: Date.now(),
      };
      await updateKarigars(current => [karigar, ...current]);
      return karigar;
    },
    [updateKarigars],
  );

  const createJob = useCallback(
    async (input: NewJobSlip) => {
      const now = Date.now();
      let created!: JobSlip;
      await updateJobs(current => {
        created = {
          ...input,
          id: newId('j'),
          number: nextJobNumber(current),
          status: 'open',
          progress: [],
          timeline: [{ status: 'open', at: now }],
          createdAt: now,
        };
        return [created, ...current];
      });
      return created;
    },
    [updateJobs],
  );

  const recordProgress = useCallback(
    (jobId: string, input: NewProgress) => {
      const now = Date.now();
      const entry = { ...input, id: newId('p'), at: now };
      return updateJobs(current =>
        current.map(job =>
          job.id === jobId ? addProgress(job, entry, now) : job,
        ),
      );
    },
    [updateJobs],
  );

  const runAction = useCallback(
    async (jobId: string, action: JobAction) => {
      const job = jobs.find(j => j.id === jobId);
      if (!job) {
        return;
      }
      if (action === 'receive' && job.status === 'completed') {
        // Finished pieces go to stock first; if that fails the job stays
        // "completed" so it can be received again.
        const totals = jobTotals(job);
        const warehouseId = WAREHOUSES[0].id;
        const note = `Job ${job.number}`;
        const base = { kind: 'inward' as const, warehouseId, note };
        if (totals.done > 0) {
          await recordStock({
            ...base,
            designId: job.designId,
            bucket: 'available',
            qty: totals.done,
          });
        }
        if (totals.rejected > 0) {
          await recordStock({
            ...base,
            designId: job.designId,
            bucket: 'rejected',
            qty: totals.rejected,
          });
        }
      }
      const now = Date.now();
      await updateJobs(current =>
        current.map(j => (j.id === jobId ? applyAction(j, action, now) : j)),
      );
    },
    [jobs, recordStock, updateJobs],
  );

  const value = useMemo(
    () => ({
      ready: karigarList.ready && jobList.ready,
      karigars: karigarList.items,
      jobs,
      addKarigar,
      createJob,
      runAction,
      recordProgress,
    }),
    [
      karigarList.ready,
      karigarList.items,
      jobList.ready,
      jobs,
      addKarigar,
      createJob,
      runAction,
      recordProgress,
    ],
  );

  return (
    <ProductionContextProvider value={value}>
      {children}
    </ProductionContextProvider>
  );
}
