// What a Monitor's card says at its right edge, from the one line the canvas row shows (Canvas monitorLine):
// a short status and, under it, the rhythm and what the last check found. Nothing here is new data.
import { EVERY } from "@/components/pages/monitors";

export type MonitorStatus = { pill: string; fired: boolean; under: string };

export function monitorStatus({ line, fired }: { line: string; fired: boolean }, waiting: boolean): MonitorStatus {
  if (waiting) return { pill: "Ready", fired: false, under: "starts with the run" };
  const [head, ...rest] = line.split(" · ");
  if (fired) return { pill: head.replace(/^fired/, "Fired"), fired: true, under: [EVERY, ...rest].join(" · ") };
  if (head.startsWith("last check")) return { pill: "Watching", fired: false, under: `${EVERY} · ${head}` };
  return { pill: "Starting", fired: false, under: EVERY };
}

/** The Intelligence row a Monitor was started from, by its label: "Talked about now: …" is "Talked about now". */
export const fromLabel = (row: string) => row.split(": ")[0];
