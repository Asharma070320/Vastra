import { lotsFor } from '../src/inventory/lots';
import type { StockEntry } from '../src/inventory/types';

const DAY = 24 * 60 * 60 * 1000;

function entry(p: Partial<StockEntry>): StockEntry {
  return {
    id: Math.random().toString(),
    movementId: 'm',
    designId: 'd1',
    warehouseId: 'w1',
    bucket: 'available',
    delta: 0,
    kind: 'inward',
    note: '',
    at: 0,
    ...p,
  };
}

describe('lotsFor', () => {
  const now = 10 * DAY;

  it('lists received batches oldest first with their age', () => {
    const lots = lotsFor(
      [
        entry({ movementId: 'b', delta: 5, at: 8 * DAY }),
        entry({ movementId: 'a', delta: 10, at: 2 * DAY, note: 'PO-1' }),
      ],
      'd1',
      now,
    );
    expect(lots.map(l => l.movementId)).toEqual(['a', 'b']);
    expect(lots[0]).toMatchObject({ remaining: 10, ageDays: 8, note: 'PO-1' });
  });

  it('takes what went out from the oldest batch first', () => {
    const lots = lotsFor(
      [
        entry({ movementId: 'a', delta: 10, at: 1 * DAY }),
        entry({ movementId: 'b', delta: 5, at: 2 * DAY }),
        entry({ movementId: 'o', kind: 'outward', delta: -12, at: 3 * DAY }),
      ],
      'd1',
      now,
    );
    expect(lots).toHaveLength(1);
    expect(lots[0]).toMatchObject({
      movementId: 'b',
      remaining: 3,
      received: 5,
    });
  });

  it('ignores other designs and other buckets', () => {
    expect(
      lotsFor(
        [
          entry({ designId: 'd2', delta: 5 }),
          entry({ bucket: 'damaged', delta: 5 }),
        ],
        'd1',
        now,
      ),
    ).toEqual([]);
  });
});
