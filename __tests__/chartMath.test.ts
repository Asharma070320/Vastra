import { linePoints, pieSlices } from '../src/reports/chartMath';

describe('chart maths', () => {
  it('splits a pie by share and skips zero values', () => {
    const slices = pieSlices([30, 0, 70], 50);
    expect(slices.map(s => s.index)).toEqual([0, 2]);
    expect(slices[0].share).toBeCloseTo(0.3);
    expect(slices[1].share).toBeCloseTo(0.7);
    expect(slices[0].path.startsWith('M 50.00 50.00')).toBe(true);
  });

  it('draws nothing when there is nothing to draw', () => {
    expect(pieSlices([], 50)).toEqual([]);
    expect(pieSlices([0, 0], 50)).toEqual([]);
  });

  it('draws one value as a whole circle without breaking', () => {
    const [only] = pieSlices([5], 50);
    expect(only.share).toBe(1);
    expect(only.path).toContain('A 50.00 50.00');
  });

  it('puts the largest value at the top of a line and the smallest at the bottom', () => {
    const pts = linePoints([0, 50, 100], 100, 100, 0);
    expect(pts[2].y).toBe(0);
    expect(pts[0].y).toBe(100);
    expect(pts[0].x).toBe(0);
    expect(pts[2].x).toBe(100);
  });

  it('centres a single point', () => {
    expect(linePoints([5], 100, 100, 0)[0].x).toBe(50);
    expect(linePoints([], 100, 100)).toEqual([]);
  });
});
