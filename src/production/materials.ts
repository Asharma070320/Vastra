export type MaterialKind = 'issue' | 'return';

export type MaterialMove = {
  id: string;
  jobId: string;
  kind: MaterialKind;
  /** Free text, e.g. "Cotton 40s (m)". */
  name: string;
  qty: number;
  note: string;
  at: number;
};

export type NewMaterialMove = Omit<MaterialMove, 'id' | 'at'>;

const key = (name: string) => name.trim().toLowerCase();

export type MaterialBalance = {
  name: string;
  issued: number;
  returned: number;
  held: number;
};

/** What each material has been issued, returned and is still with the karigar. */
export function balancesFor(
  moves: readonly MaterialMove[],
  jobId: string,
): MaterialBalance[] {
  const byName = new Map<string, MaterialBalance>();
  for (const move of moves) {
    if (move.jobId !== jobId) {
      continue;
    }
    const row = byName.get(key(move.name)) ?? {
      name: move.name.trim(),
      issued: 0,
      returned: 0,
      held: 0,
    };
    if (move.kind === 'issue') {
      row.issued += move.qty;
    } else {
      row.returned += move.qty;
    }
    row.held = row.issued - row.returned;
    byName.set(key(move.name), row);
  }
  return [...byName.values()];
}

export type MaterialErrors = { name?: string; qty?: string };

export function validateMaterial(
  input: NewMaterialMove,
  moves: readonly MaterialMove[],
): MaterialErrors {
  const errors: MaterialErrors = {};
  if (!input.name.trim()) {
    errors.name = 'Enter the material';
  }
  if (!(input.qty > 0)) {
    errors.qty = 'Enter the quantity';
  } else if (input.kind === 'return' && input.name.trim()) {
    const held =
      balancesFor(moves, input.jobId).find(b => key(b.name) === key(input.name))
        ?.held ?? 0;
    if (input.qty > held) {
      errors.qty =
        held > 0
          ? `Only ${held} is with the karigar`
          : 'None of this material was issued';
    }
  }
  return errors;
}
