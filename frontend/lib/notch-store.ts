// The notch's view of the open canvas, held in this Next server's memory: the canvas posts its state every
// second (POST /api/notch/sync) and takes back what the notch asked for. One process, one canvas; nothing is
// written to disk. Kept on globalThis so a dev-server reload does not drop it.
import { notchState, type NotchCommand, type NotchState } from "./notch";

type Store = { state: NotchState; seq: number; commands: NotchCommand[]; syncedAt: number };
const g = globalThis as unknown as { __kairosNotch?: Store };
const store = (): Store => (g.__kairosNotch ??= { state: notchState(null, 0), seq: 0, commands: [], syncedAt: 0 });

export function readState(): NotchState & { canvasOpen: boolean } {
  const s = store();
  return { ...s.state, canvasOpen: Date.now() - s.syncedAt < 5000 };
}
// The canvas reports; the sequence number moves only when what the notch would show changed.
export function sync(next: NotchState): NotchCommand[] {
  const s = store();
  const { seq: _ignored, ...a } = next;
  const { seq: _old, ...b } = s.state;
  if (JSON.stringify(a) !== JSON.stringify(b)) s.seq += 1;
  s.state = { ...next, seq: s.seq };
  s.syncedAt = Date.now();
  const out = s.commands;
  s.commands = [];
  return out;
}
export function enqueue(c: NotchCommand) {
  store().commands.push(c);
}
