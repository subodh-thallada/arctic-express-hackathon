// The canvas is a strict grid: four columns (company, what is watched, the trend, the video), one
// card width, fixed row steps. Cards may be dragged, and always snap back onto a free cell, so the
// picture never gets messy.
export const COLUMNS = [
  { id: "company", label: "Company" },
  { id: "watching", label: "Watching" },
  { id: "trend", label: "Trend" },
  { id: "video", label: "Video" },
] as const;

export const CARD = { w: 260, h: 104 };
// The company card holds its fact chips and page dots, and the video card its buttons: two rows each.
export const rowsOf = (k: Kind) => (k === "pack" || k === "company" ? 2 : 1);
export const CELL = { x: 360, y: 136 }; // card plus gap
export type Cell = { col: number; row: number };
export type Item = Cell & { id: string; kind: Kind; ref?: string };
export type Kind = "company" | "file" | "learned" | "source" | "more" | "trend" | "declined" | "pack" | "past";

export type GridScene = {
  sources: string[];
  moreSources: number;
  trend: string | null;
  declined: string | null;
  pack: string | null;
  file: string | null;
  learned: boolean;
};

export function layoutGrid(s: GridScene): Item[] {
  const out: Item[] = [];
  const col = (c: number, list: [Kind, string, string?][]) => list.forEach(([kind, id, ref], row) => out.push({ id, kind, col: c, row, ref }));
  out.push({ id: "company", kind: "company", col: 0, row: 0 });
  let r0 = rowsOf("company");
  if (s.file) out.push({ id: `file:${s.file}`, kind: "file", col: 0, row: r0++, ref: s.file });
  if (s.learned) out.push({ id: "learned", kind: "learned", col: 0, row: r0++ });
  col(1, [...s.sources.map((id) => ["source", `source:${id}`, id] as [Kind, string, string]), ...(s.moreSources > 0 ? [["more", "more"] as [Kind, string]] : [])]);
  col(2, [...(s.trend ? [["trend", `trend:${s.trend}`, s.trend] as [Kind, string, string]] : []), ...(s.declined ? [["declined", `declined:${s.declined}`, s.declined] as [Kind, string, string]] : [])]);
  // The video card carries the Approve and Reject buttons, so it takes two rows.
  if (s.pack) out.push({ id: `pack:${s.pack}`, kind: "pack", col: 3, row: 0, ref: s.pack });
  out.push({ id: "past", kind: "past", col: 3, row: s.pack ? 2 : 0 });
  return out;
}

export const xyOf = (c: Cell) => ({ x: c.col * CELL.x, y: c.row * CELL.y });
export const cellOf = (p: { x: number; y: number }): Cell => ({
  col: Math.min(COLUMNS.length - 1, Math.max(0, Math.round(p.x / CELL.x))),
  row: Math.max(0, Math.round(p.y / CELL.y)),
});
export const snap = (p: { x: number; y: number }) => xyOf(cellOf(p));

// Applies the user's moves on top of the default layout; a card moved onto a taken cell goes to the
// first free row below it in that column.
export function placeAll(items: Item[], moved: Record<string, Cell>): Item[] {
  const taken = new Set<string>();
  const key = (c: Cell) => `${c.col}:${c.row}`;
  const take = (i: Item, c: Cell) => { for (let r = 0; r < rowsOf(i.kind); r++) taken.add(key({ col: c.col, row: c.row + r })); };
  const free = (i: Item, c: Cell) => Array.from({ length: rowsOf(i.kind) }, (_, r) => !taken.has(key({ col: c.col, row: c.row + r }))).every(Boolean);
  const fixed = items.filter((i) => !moved[i.id]);
  for (const i of fixed) take(i, i);
  const placed = items.filter((i) => moved[i.id]).map((i) => {
    const c = { ...moved[i.id] };
    while (!free(i, c)) c.row += 1;
    take(i, c);
    return { ...i, ...c };
  });
  const byId = new Map(placed.map((p) => [p.id, p]));
  return items.map((i) => byId.get(i.id) ?? i);
}

export type Wire = { id: string; from: string; to: string };
export function wiresFor(items: Item[]): Wire[] {
  const has = (k: Kind) => items.filter((i) => i.kind === k);
  const trend = has("trend")[0];
  const pack = has("pack")[0];
  const w: Wire[] = [];
  const link = (from?: Item, to?: Item) => from && to && w.push({ id: `${from.id}>${to.id}`, from: from.id, to: to.id });
  const company = has("company")[0];
  for (const s of has("source")) {
    link(company, s);
    link(s, trend);
  }
  link(trend, has("declined")[0]);
  link(trend, pack);
  link(pack ?? trend, has("past")[0]);
  for (const k of ["file", "learned"] as Kind[]) for (const i of has(k)) link(i, company);
  return w;
}
