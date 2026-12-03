import type { LedgerItem } from "@/lib/api";

export type LedgerFilter = "all" | "accepted" | "rejected" | "topup";

export function newestFirst(items: LedgerItem[]): LedgerItem[] {
  return [...items].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export function filterLedger(items: LedgerItem[], f: LedgerFilter): LedgerItem[] {
  return f === "all" ? items : items.filter((x) => x.kind === f);
}

// A rejection is shown as an explicit zero so the "pay only for a yes" promise is visible on every row.
export function deltaLabel(item: LedgerItem): string {
  if (item.kind === "rejected") return "0 · rejected";
  if (item.kind === "topup") return `+${Math.abs(item.credits)}`;
  return `−${Math.abs(item.credits)}`;
}

// Same rule the sample autopilot uses (lib/sample.ts): local calendar day, accepted pieces only.
export function spentToday(items: LedgerItem[], now: Date = new Date()): number {
  const today = now.toDateString();
  return items
    .filter((x) => x.kind === "accepted" && new Date(x.at).toDateString() === today)
    .reduce((n, x) => n - x.credits, 0);
}

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export function shortTime(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : fmt.format(d);
}
