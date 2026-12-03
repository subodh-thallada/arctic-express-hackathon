// The canvas, as in the swarm-final mock: five stacks left to right, each a small label above a
// loose column of rows, no boxes. A stack is as wide as its widest row and grows as rows are added.
export type StackId = "company" | "intelligence" | "monitor" | "generation" | "distribution";
export const STACKS: readonly StackId[] = ["company", "intelligence", "monitor", "generation", "distribution"];
export const GAP = 88; // between stacks
export const TOP = 32; // the label (24) and its gap (8)
const STEP = 8;
const SLOT = 48; // a row's height; the first chip sits in one so the connectors line up

export type Kind = "row" | "chip" | "ready" | "tile" | "past";
export type Entry = { id: string; stack: StackId; kind: Kind; w: number; h: number };
export type Move = { stack: StackId; index: number };
export type Box = { x: number; y: number; w: number; h: number; stack: StackId };
export type Laid = {
  stacks: { id: StackId; x: number; w: number; h: number }[];
  at: Record<string, Box>;
  order: Record<StackId, Entry[]>;
  wires: { from: StackId; to: StackId; x1: number; x2: number; y: number }[];
};

function arrange(items: Entry[], moves: Record<string, Move>) {
  const order = Object.fromEntries(STACKS.map((s) => [s, items.filter((i) => i.stack === s)])) as Record<StackId, Entry[]>;
  for (const [id, mv] of Object.entries(moves)) {
    const item = items.find((i) => i.id === id);
    if (!item || !order[mv.stack]) continue;
    for (const s of STACKS) order[s] = order[s].filter((i) => i.id !== id);
    order[mv.stack].splice(Math.max(0, Math.min(mv.index, order[mv.stack].length)), 0, item);
  }
  return order;
}

export function lay(items: Entry[], moves: Record<string, Move>, labels: Record<StackId, number>, gaps: Partial<Record<StackId, number>> = {}): Laid {
  const order = arrange(items, moves);
  const at: Record<string, Box> = {};
  const stacks: Laid["stacks"] = [];
  let x = 0;
  for (const id of STACKS) {
    const list = order[id];
    const across = list.filter((e) => e.kind === "ready" || e.kind === "tile");
    const down = list.filter((e) => !across.includes(e));
    let w = labels[id] ?? 0;
    let cx = 0;
    for (const e of across) {
      at[e.id] = { x: x + cx, y: TOP, w: e.w, h: e.h, stack: id };
      cx += e.w + STEP;
    }
    if (across.length) w = Math.max(w, cx - STEP);
    for (const e of down) if (e.kind !== "row") w = Math.max(w, e.w);
    w = Math.max(w, ...down.filter((e) => e.kind === "row").map((e) => e.w), 0);
    let y = across.length ? TOP + Math.max(...across.map((e) => e.h)) + STEP : TOP;
    down.forEach((e, n) => {
      if (e.kind === "past") y += STEP;
      const slot = e.kind === "chip" && n === 0 && !across.length ? SLOT : e.h;
      at[e.id] = { x, y: y + (slot - e.h) / 2, w: e.kind === "row" ? w : e.w, h: e.h, stack: id };
      y += slot + STEP;
    });
    const h = Math.max(TOP, y - STEP, ...across.map((e) => TOP + e.h));
    stacks.push({ id, x, w, h });
    x += w + (gaps[id] ?? GAP);
  }
  const wires = stacks.slice(0, -1).map((s, i) => ({ from: s.id, to: stacks[i + 1].id, x1: s.x + s.w, x2: stacks[i + 1].x, y: TOP + SLOT / 2 }));
  return { stacks, at, order, wires };
}

/** Where an item let go at `p` (its centre) belongs: the stack under it, or the nearer one, and its place. */
export function dropAt(l: Laid, id: string, p: { x: number; y: number }): Move {
  const dist = (s: Laid["stacks"][number]) => (p.x < s.x ? s.x - p.x : p.x > s.x + s.w ? p.x - s.x - s.w : 0);
  const s = l.stacks.reduce((a, b) => (dist(b) < dist(a) ? b : a));
  const others = l.order[s.id].filter((e) => e.id !== id);
  const across = (e: Entry) => e.kind === "ready" || e.kind === "tile";
  const index = others.filter((e) => {
    const a = l.at[e.id];
    return across(e) ? a.x + a.w / 2 < p.x : a.y + a.h / 2 < p.y;
  }).length;
  return { stack: s.id, index };
}
