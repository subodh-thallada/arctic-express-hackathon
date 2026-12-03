// Where a link into the app lands: a Creem checkout comes back to "/?view=subscription&checkout=done" (170).
export type Place = "canvas" | "monitors" | "library" | "knowledge" | "subscription";
const PLACES: Place[] = ["canvas", "monitors", "library", "knowledge", "subscription"];

export function landing(search: string): { view: Place | null; paid: boolean } {
  const q = new URLSearchParams(search);
  const v = q.get("view") as Place | null;
  return { view: v && PLACES.includes(v) ? v : null, paid: q.get("checkout") === "done" };
}
