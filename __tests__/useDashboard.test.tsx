import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { buildSampleDashboard } from '../src/dashboard/sampleApi';
import {
  DashboardData,
  DashboardError,
  DashboardFilter,
} from '../src/dashboard/types';
import { useDashboard } from '../src/hooks/useDashboard';

type Fetcher = (filter: DashboardFilter) => Promise<DashboardData>;

function renderDashboard(fetcher: Fetcher, filter: DashboardFilter) {
  const result = {
    current: undefined as unknown as ReturnType<typeof useDashboard>,
  };
  function Probe({ filter: f }: { filter: DashboardFilter }) {
    result.current = useDashboard(f, fetcher);
    return null;
  }
  let renderer!: TestRenderer.ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(<Probe filter={filter} />);
  });
  return {
    result,
    setFilter: (f: DashboardFilter) => {
      act(() => {
        renderer.update(<Probe filter={f} />);
      });
    },
  };
}

const TODAY: DashboardFilter = { range: 'today', branchId: 'all' };
// Lets the pending request settle (it takes several promise ticks).
const flush = () =>
  act(async () => {
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  });

describe('useDashboard', () => {
  it('goes from loading to ready', async () => {
    const fetcher = jest.fn(async (f: DashboardFilter) =>
      buildSampleDashboard(f),
    );
    const { result } = renderDashboard(fetcher, TODAY);
    expect(result.current.state.status).toBe('loading');
    await flush();
    expect(result.current.state.status).toBe('ready');
  });

  it('reports why loading failed and recovers on retry', async () => {
    const fetcher = jest
      .fn<ReturnType<Fetcher>, Parameters<Fetcher>>()
      .mockRejectedValueOnce(new DashboardError('offline'))
      .mockImplementation(async f => buildSampleDashboard(f));
    const { result } = renderDashboard(fetcher, TODAY);
    await flush();
    expect(result.current.state).toEqual({ status: 'error', kind: 'offline' });

    await act(async () => result.current.retry());
    expect(result.current.state.status).toBe('ready');
  });

  it('keeps the cards when a refresh fails', async () => {
    const fetcher = jest
      .fn<ReturnType<Fetcher>, Parameters<Fetcher>>()
      .mockImplementationOnce(async f => buildSampleDashboard(f))
      .mockRejectedValueOnce(new DashboardError('failed'));
    const { result } = renderDashboard(fetcher, TODAY);
    await flush();

    await act(async () => result.current.refresh());
    expect(result.current.state.status).toBe('ready');
    expect(result.current.staleError).toBe('failed');
    expect(result.current.refreshing).toBe(false);
  });

  it('ignores an old answer that arrives after a newer filter', async () => {
    let finishFirst!: (data: DashboardData) => void;
    const first = new Promise<DashboardData>(resolve => {
      finishFirst = resolve;
    });
    const fetcher = jest
      .fn<ReturnType<Fetcher>, Parameters<Fetcher>>()
      .mockReturnValueOnce(first)
      .mockImplementation(async f => buildSampleDashboard(f));

    const { result, setFilter } = renderDashboard(fetcher, TODAY);
    setFilter({ range: 'month', branchId: 'all' });
    await flush();
    const showing = result.current.state;

    await act(async () => {
      finishFirst(buildSampleDashboard(TODAY));
    });
    expect(result.current.state).toBe(showing);
  });
});
