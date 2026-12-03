import type { KnowledgeWeb, WebNode } from "./web";

/**
 * The web's give: a node you hold follows the pointer, the nodes joined to it follow a little (less
 * the further they are along the lines), and on release every node springs back to where the
 * layout put it. Pointing at a node leans its neighbours a few px toward it. Nodes keep their laid-out
 * home; only an offset from it moves, so the layout itself never changes and a node at rest costs
 * nothing (it is absent from the map).
 *
 * Pure and stepwise, so the caller owns the frame loop and a test can step it without a clock.
 */

export type Offset = Readonly<{ x: number; y: number }>;
type Moving = Readonly<{ x: number; y: number; vx: number; vy: number }>;
/** Per-node displacement from its home (the web's laid-out x/y), with velocity. Nodes at rest are absent. */
export type WebMotionState = Readonly<{ offsets: ReadonlyMap<string, Moving> }>;
export const REST: WebMotionState = { offsets: new Map() };
export type WebMotionInput = Readonly<{
  web: KnowledgeWeb;
  /** The node being dragged and where its centre should be, in world coordinates; null when nothing is held. */
  held: Readonly<{ id: string; x: number; y: number }> | null;
  /** The node the pointer is on, whose neighbours lean toward it; null for none. */
  hover: string | null;
  /** Seconds since the last step, clamp internally to at most 1/30. */
  dt: number;
}>;

/** A gentle UI spring: just under critical damping (2√170 ≈ 26), so at most a hair of overshoot, home in about half a second. */
const STIFFNESS = 170, DAMPING = 22;
/** How much of the held node's pull reaches one and two lines away. */
const FOLLOW = [0.35, 0.12] as const;
const LEAN = 4;
/** Closer than this, in px and px/s, a node is home and still. */
const STILL = 0.1;
const MAX_DT = 1 / 30;

type Shape = Readonly<{ home: ReadonlyMap<string, WebNode>; next: ReadonlyMap<string, readonly string[]> }>;
const shapes = new WeakMap<KnowledgeWeb, Shape>();
/** Each node and who it is joined to, worked out once per web so a step touches only what moves. */
function shapeOf(web: KnowledgeWeb): Shape {
  const known = shapes.get(web);
  if (known) return known;
  const home = new Map(web.nodes.map((node) => [node.id, node]));
  const next = new Map<string, string[]>();
  const join = (a: string, b: string) => {
    const list = next.get(a);
    if (!list) next.set(a, [b]);
    else if (!list.includes(b)) list.push(b);
  };
  for (const link of web.links) {
    if (link.from === link.to || !home.has(link.from) || !home.has(link.to)) continue;
    join(link.from, link.to);
    join(link.to, link.from);
  }
  const shape = { home, next };
  shapes.set(web, shape);
  return shape;
}

/** Where each node other than home wants to be: a share of the drag, or a lean toward the pointed-at node. */
function targets(shape: Shape, input: WebMotionInput): Map<string, Offset> {
  const want = new Map<string, Offset>();
  const { held, hover } = input;
  if (held) {
    const from = shape.home.get(held.id);
    if (!from) return want;
    const dx = held.x - from.x, dy = held.y - from.y;
    // Breadth first, so the first time a node is reached is its shortest, strongest path.
    const seen = new Set([held.id]);
    let ring = [held.id];
    for (const share of FOLLOW) {
      const out: string[] = [];
      for (const id of ring) {
        for (const near of shape.next.get(id) ?? []) {
          if (seen.has(near)) continue;
          seen.add(near);
          out.push(near);
          want.set(near, { x: dx * share, y: dy * share });
        }
      }
      ring = out;
    }
    return want;
  }
  const at = hover === null ? undefined : shape.home.get(hover);
  if (!at) return want;
  for (const near of shape.next.get(at.id) ?? []) {
    const node = shape.home.get(near)!;
    const dx = at.x - node.x, dy = at.y - node.y, length = Math.hypot(dx, dy);
    if (length > 0) want.set(near, { x: (dx / length) * LEAN, y: (dy / length) * LEAN });
  }
  return want;
}

const ZERO: Offset = { x: 0, y: 0 };

/** One step of the springs. Pure: same input, same output. */
export function webMotionStep(state: WebMotionState, input: WebMotionInput): WebMotionState {
  const shape = shapeOf(input.web);
  const dt = Math.min(Math.max(input.dt, 0), MAX_DT);
  const want = targets(shape, input);
  const offsets = new Map<string, Moving>();
  const { held } = input;
  const heldHome = held ? shape.home.get(held.id) : undefined;
  if (held && heldHome) offsets.set(held.id, { x: held.x - heldHome.x, y: held.y - heldHome.y, vx: 0, vy: 0 });
  const moving = new Set([...state.offsets.keys(), ...want.keys()]);
  for (const id of moving) {
    if (offsets.has(id) || !shape.home.has(id)) continue;
    const now = state.offsets.get(id) ?? { x: 0, y: 0, vx: 0, vy: 0 };
    const goal = want.get(id) ?? ZERO;
    // Semi-implicit Euler: velocity first, then position from the new velocity, which stays stable at these rates.
    const vx = now.vx + (STIFFNESS * (goal.x - now.x) - DAMPING * now.vx) * dt;
    const vy = now.vy + (STIFFNESS * (goal.y - now.y) - DAMPING * now.vy) * dt;
    const x = now.x + vx * dt, y = now.y + vy * dt;
    const home = goal === ZERO && Math.hypot(x, y) < STILL && Math.hypot(vx, vy) < STILL;
    if (!home) offsets.set(id, { x, y, vx, vy });
  }
  return { offsets };
}

/** True when nothing is held and every node is back home and still: the caller stops its frame loop. */
export function webMotionSettled(state: WebMotionState, held: WebMotionInput["held"]): boolean {
  if (held) return false;
  for (const o of state.offsets.values()) {
    if (Math.hypot(o.x, o.y) >= STILL || Math.hypot(o.vx, o.vy) >= STILL) return false;
  }
  return true;
}

/** A node's displayed position: home plus its offset. */
export function shownAt(node: Readonly<{ id: string; x: number; y: number }>, state: WebMotionState): Offset {
  const o = state.offsets.get(node.id);
  return o ? { x: node.x + o.x, y: node.y + o.y } : { x: node.x, y: node.y };
}
