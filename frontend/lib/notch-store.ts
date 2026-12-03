// The notch's view of the open canvas, held in this Next server's memory: each open canvas posts its state
// every second (POST /api/notch/sync). Several tabs may be open; the notch follows ONE: the canvas that most
// recently started a company and still reports (else the latest idle one), and only that canvas receives the
// notch's commands. Nothing is written to disk; kept on globalThis so a dev-server reload does not drop it.
import { notchState, type NotchCommand, type NotchState } from "./notch";

const ALIVE_MS = 5000;
type Canvas = { id: string; since: number; at: number; state: NotchState };
type Store = { canvases: Map<string, Canvas>; shown: string; seq: number; commands: NotchCommand[] };
const g = globalThis as unknown as { __kairosNotchV2?: Store };
const store = (): Store => (g.__kairosNotchV2 ??= { canvases: new Map(), shown: "", seq: 0, commands: [] });
export function reset() {
  g.__kairosNotchV2 = undefined;
}

function followed(now: number): Canvas | null {
  const live = [...store().canvases.values()].filter((c) => now - c.at < ALIVE_MS);
  return live.sort((a, b) => b.since - a.since || b.at - a.at)[0] ?? null;
}

export function readState(now = Date.now()): NotchState & { canvasOpen: boolean } {
  const c = followed(now);
  return { ...(c?.state ?? notchState(null, 0)), seq: store().seq, canvasOpen: !!c };
}

// since: when this canvas got its company (0 while it has none).
export function sync(next: NotchState, canvas: { id: string; since: number }, now = Date.now()): NotchCommand[] {
  const s = store();
  s.canvases.set(canvas.id, { ...canvas, at: now, state: next });
  for (const [id, c] of s.canvases) if (now - c.at > ALIVE_MS * 4) s.canvases.delete(id);
  const f = followed(now);
  const { seq: _seq, ...shown } = f?.state ?? notchState(null, 0);
  const key = `${f?.id ?? ""}:${JSON.stringify(shown)}`;
  if (key !== s.shown) {
    s.shown = key;
    s.seq += 1;
  }
  if (f?.id !== canvas.id) return [];
  const out = s.commands;
  s.commands = [];
  return out;
}
export function enqueue(c: NotchCommand) {
  store().commands.push(c);
}
