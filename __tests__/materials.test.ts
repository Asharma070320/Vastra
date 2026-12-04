import { balancesFor, validateMaterial } from '../src/production/materials';
import type { MaterialMove } from '../src/production/materials';

const move = (
  kind: MaterialMove['kind'],
  qty: number,
  name = 'Cotton',
  jobId = 'j1',
): MaterialMove => ({
  id: `${kind}${qty}`,
  jobId,
  kind,
  name,
  qty,
  note: '',
  at: 1,
});

describe('material ledger', () => {
  const moves = [
    move('issue', 10),
    move('issue', 5, 'cotton'),
    move('return', 4),
  ];

  it('totals issued, returned and held per material, ignoring case', () => {
    expect(balancesFor(moves, 'j1')).toEqual([
      { name: 'Cotton', issued: 15, returned: 4, held: 11 },
    ]);
  });

  it('keeps jobs apart', () => {
    expect(
      balancesFor([...moves, move('issue', 9, 'Silk', 'j2')], 'j1'),
    ).toHaveLength(1);
  });

  it('needs a material and a quantity', () => {
    const errors = validateMaterial(
      { jobId: 'j1', kind: 'issue', name: '', qty: 0, note: '' },
      [],
    );
    expect(errors.name).toBeTruthy();
    expect(errors.qty).toBeTruthy();
  });

  it('cannot return more than the karigar holds', () => {
    const base = {
      jobId: 'j1',
      kind: 'return' as const,
      name: 'cotton',
      note: '',
    };
    expect(validateMaterial({ ...base, qty: 12 }, moves).qty).toMatch(
      'Only 11',
    );
    expect(validateMaterial({ ...base, qty: 11 }, moves)).toEqual({});
    expect(
      validateMaterial({ ...base, name: 'Silk', qty: 1 }, moves).qty,
    ).toMatch('None');
  });
});
