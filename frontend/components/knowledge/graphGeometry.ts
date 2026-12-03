/** World-space geometry shared by layout, routing, labels and the camera. No DOM. */
export type GraphPoint = { x: number; y: number };
export type GraphBox = GraphPoint & { width: number; height: number };
export type Cubic = { from: GraphPoint; c1: GraphPoint; c2: GraphPoint; to: GraphPoint };
export const mix = (a: GraphPoint, b: GraphPoint, t: number): GraphPoint => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const distance = (a: GraphPoint, b: GraphPoint) => Math.hypot(a.x - b.x, a.y - b.y);
export function contains(box: GraphBox, p: GraphPoint, pad = 0) {
  return p.x >= box.x - pad && p.x <= box.x + box.width + pad && p.y >= box.y - pad && p.y <= box.y + box.height + pad;
}
export function overlaps(a: GraphBox, b: GraphBox, pad = 0) {
  return a.x < b.x + b.width + pad && a.x + a.width + pad > b.x && a.y < b.y + b.height + pad && a.y + a.height + pad > b.y;
}
export function boundsOf(points: Iterable<GraphPoint>, pad = 48): GraphBox {
  const all = [...points].filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  if (!all.length) return { x: -pad, y: -pad, width: 2 * pad || 1, height: 2 * pad || 1 };
  const xs = all.map((p) => p.x), ys = all.map((p) => p.y);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x: x - pad, y: y - pad, width: Math.max(1, Math.max(...xs) - x) + 2 * pad, height: Math.max(1, Math.max(...ys) - y) + 2 * pad };
}
export function boxPoints(box: GraphBox): GraphPoint[] {
  return [box, { x: box.x + box.width, y: box.y + box.height }];
}
export function splitCubic(c: Cubic, t: number): [Cubic, Cubic] {
  const a = mix(c.from, c.c1, t), b = mix(c.c1, c.c2, t), d = mix(c.c2, c.to, t);
  const e = mix(a, b, t), f = mix(b, d, t), p = mix(e, f, t);
  return [{ from: c.from, c1: a, c2: e, to: p }, { from: p, c1: f, c2: d, to: c.to }];
}
export function cubicAt(c: Cubic, t: number): GraphPoint { return splitCubic(c, t)[0].to; }
export function cubicSlice(c: Cubic, start: number, end: number): Cubic {
  const left = splitCubic(c, end)[0];
  return start <= 0 ? left : splitCubic(left, start / Math.max(end, Number.EPSILON))[1];
}
export function cubicPath(c: Cubic): string {
  const p = (v: GraphPoint) => `${v.x.toFixed(3)},${v.y.toFixed(3)}`;
  return `M${p(c.from)} C${p(c.c1)} ${p(c.c2)} ${p(c.to)}`;
}
export function pointSegmentDistance(p: GraphPoint, a: GraphPoint, b: GraphPoint) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return distance(p, mix(a, b, t));
}
/** Flatness bound catches curves whose endpoints both miss a small obstacle. */
export function sampleCurve(curve: Cubic, tolerance = 0.35): { point: GraphPoint; t: number }[] {
  const result = [{ point: curve.from, t: 0 }];
  function visit(c: Cubic, start: number, end: number, depth: number) {
    const flatness = Math.max(pointSegmentDistance(c.c1, c.from, c.to), pointSegmentDistance(c.c2, c.from, c.to));
    if (flatness <= tolerance || depth >= 12) { result.push({ point: c.to, t: end }); return; }
    const [a, b] = splitCubic(c, 0.5), mid = (start + end) / 2;
    visit(a, start, mid, depth + 1); visit(b, mid, end, depth + 1);
  }
  visit(curve, 0, 1, 0);
  return result;
}
/** Liang–Barsky: entry AND exit, including an outside→outside crossing. */
export function segmentBoxInterval(a: GraphPoint, b: GraphPoint, box: GraphBox, pad = 0): [number, number] | null {
  let low = 0, high = 1;
  const dx = b.x - a.x, dy = b.y - a.y;
  for (const [p, q] of [[-dx, a.x - box.x + pad], [dx, box.x + box.width + pad - a.x], [-dy, a.y - box.y + pad], [dy, box.y + box.height + pad - a.y]]) {
    if (Math.abs(p!) < 1e-12) { if (q! < 0) return null; continue; }
    const t = q! / p!;
    if (p! < 0) low = Math.max(low, t); else high = Math.min(high, t);
    if (low > high) return null;
  }
  return [low, high];
}
