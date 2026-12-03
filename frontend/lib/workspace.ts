// Wired but staged, the canvas runs on the built-in store, so the backend never learns which company is on
// screen, and the wallet and its CREEM checkouts answer "Choose a company first". Selecting the backend's own
// workspace for the same site costs nothing (no read, no scan), unlike saving the company (team, 2026-12-03).
import type { Workspace } from "./api";

const host = (u: string) => {
  try {
    return new URL(/^https?:\/\//i.test(u.trim()) ? u.trim() : `https://${u.trim()}`).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
};

export function workspaceFor(list: Workspace[], site: string): Workspace | null {
  const h = host(site);
  if (!h.includes(".")) return null;
  return list.find((w) => host(w.url) === h) ?? null;
}
