export type Slice = {
  index: number;
  value: number;
  share: number;
  path: string;
};

const point = (cx: number, cy: number, r: number, angle: number) => ({
  x: cx + r * Math.cos(angle),
  y: cy + r * Math.sin(angle),
});

/** Pie slices as SVG paths, starting at the top and going clockwise. */
export function pieSlices(values: readonly number[], radius: number): Slice[] {
  const total = values.reduce((sum, v) => sum + Math.max(0, v), 0);
  if (total <= 0) {
    return [];
  }
  const c = radius;
  let start = -Math.PI / 2;
  const slices: Slice[] = [];
  values.forEach((raw, index) => {
    const value = Math.max(0, raw);
    if (value === 0) {
      return;
    }
    const share = value / total;
    // A full circle cannot be drawn as one arc, so nudge it just short.
    const sweep = Math.min(share, 0.9999) * Math.PI * 2;
    const end = start + sweep;
    const a = point(c, c, radius, start);
    const b = point(c, c, radius, end);
    const large = sweep > Math.PI ? 1 : 0;
    const f = (n: number) => n.toFixed(2);
    slices.push({
      index,
      value,
      share,
      path: `M ${f(c)} ${f(c)} L ${f(a.x)} ${f(a.y)} A ${f(radius)} ${f(
        radius,
      )} 0 ${large} 1 ${f(b.x)} ${f(b.y)} Z`,
    });
    start += share * Math.PI * 2;
  });
  return slices;
}

export type Pt = { x: number; y: number };

/** Points for a line chart that fills the box, lowest value at the bottom. */
export function linePoints(
  values: readonly number[],
  width: number,
  height: number,
  pad = 8,
): Pt[] {
  if (values.length === 0) {
    return [];
  }
  const max = Math.max(...values, 0);
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  return values.map((v, i) => ({
    x:
      pad +
      (values.length === 1 ? innerW / 2 : (i / (values.length - 1)) * innerW),
    y: pad + (max > 0 ? innerH - (v / max) * innerH : innerH),
  }));
}
