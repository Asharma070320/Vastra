import type { Design } from './types';

/** The parts of a design the edit screen changes; photo, video and prices stay. */
export type DesignEdit = Pick<
  Design,
  | 'name'
  | 'salesPrice'
  | 'description'
  | 'tags'
  | 'hsn'
  | 'gst'
  | 'minStock'
  | 'minOrder'
  | 'setWise'
  | 'outOfStock'
  | 'recipe'
  | 'note'
>;

export const editOf = (d: Design): DesignEdit => ({
  name: d.name,
  salesPrice: d.salesPrice,
  description: d.description,
  tags: d.tags,
  hsn: d.hsn,
  gst: d.gst,
  minStock: d.minStock,
  minOrder: d.minOrder,
  setWise: d.setWise,
  outOfStock: d.outOfStock,
  recipe: d.recipe,
  note: d.note,
});

/** "a, b ,,c" becomes ["a", "b", "c"], without repeats. */
export const parseTags = (text: string): string[] => [
  ...new Set(
    text
      .split(',')
      .map(t => t.trim())
      .filter(Boolean),
  ),
];

/** Error for a name already used by another design; empty name is also refused. */
export function validateDesignName(
  name: string,
  others: readonly Pick<Design, 'name'>[],
): string {
  const clean = name.trim();
  if (!clean) {
    return 'Design name/number is required';
  }
  const taken = others.some(
    o => o.name.trim().toLowerCase() === clean.toLowerCase(),
  );
  return taken ? 'Another design already has this name' : '';
}

export const isChanged = (a: DesignEdit, b: DesignEdit): boolean =>
  JSON.stringify(a) !== JSON.stringify(b);
