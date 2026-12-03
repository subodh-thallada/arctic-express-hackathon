// The sample's trend heat on the Monitor rows. SAMPLE stand-ins the team gave (creem.io: 62, 41, 18): the
// trend that will fire starts hottest, the rest below it; while watching each check drifts a point or two and
// never crosses the line by itself; on the presenter's event the hottest climbs to the decision's score.
import { THRESHOLD } from "./api";

export type Heat = { heat: number; direction: "up" | "flat" | "down" };

const START = [62, 41, 18];
export function startHeat(rank: number): Heat {
  return { heat: START[rank] ?? Math.max(6, 18 - 4 * (rank - 2)), direction: "flat" };
}

// A short history ending on the heat, for the sparkline: rising for the hottest, flat, then falling.
export function history(h: Heat, n = 8): number[] {
  const span = h.heat >= 60 ? 14 : h.heat >= 30 ? 0 : -9;
  return Array.from({ length: n }, (_, i) => Math.round(h.heat - span + (span * i) / (n - 1)));
}

// One check's drift: step is -2..2; the heat stays between 5 and just under the line.
export function drift(h: number, step: number): Heat {
  const next = Math.max(5, Math.min(THRESHOLD.propose - 3, h + step));
  return { heat: next, direction: next > h ? "up" : next < h ? "down" : "flat" };
}

// The climb on the event, in even steps ending exactly on the score.
export function climb(from: number, to: number, steps = 5): number[] {
  return Array.from({ length: steps }, (_, i) => Math.round(from + ((to - from) * (i + 1)) / steps));
}
