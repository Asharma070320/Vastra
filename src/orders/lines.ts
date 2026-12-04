import type { Design } from '../catalog/types';
import type { OrderLine } from './types';

/**
 * The order lines for the designs the user gave a quantity to.
 * A design already on the order keeps its rate; a new one starts at its
 * catalogue sales price.
 */
export function buildLines(
  designs: Design[],
  quantities: Record<string, number>,
  existing: OrderLine[],
): OrderLine[] {
  return designs
    .filter(design => (quantities[design.id] ?? 0) > 0)
    .map(design => {
      const before = existing.find(line => line.designId === design.id);
      return {
        designId: design.id,
        name: design.name,
        qty: quantities[design.id],
        rate: before ? before.rate : Number(design.salesPrice) || 0,
      };
    });
}

/** Starting quantities for the design picker. */
export function quantitiesOf(lines: OrderLine[]): Record<string, number> {
  return Object.fromEntries(lines.map(line => [line.designId, line.qty]));
}
