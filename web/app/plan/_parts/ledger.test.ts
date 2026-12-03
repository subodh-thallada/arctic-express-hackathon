import { describe, expect, it } from "vitest";
import type { LedgerItem } from "@/lib/api";
import { deltaLabel, filterLedger, newestFirst, spentToday } from "./ledger";

const now = new Date(2026, 11, 3, 15, 0);
const at = (d: Date) => d.toISOString();
const items: LedgerItem[] = [
  { id: "a", kind: "topup", title: "Starter", credits: 3, at: at(new Date(2026, 11, 3, 9, 0)) },
  { id: "b", kind: "accepted", title: "One", credits: -1, proposalId: "p1", at: at(new Date(2026, 11, 3, 12, 0)) },
  { id: "c", kind: "rejected", title: "Two", credits: 0, proposalId: "p2", at: at(new Date(2026, 11, 3, 13, 0)) },
  { id: "d", kind: "accepted", title: "Old", credits: -2, proposalId: "p3", at: at(new Date(2026, 11, 2, 23, 30)) },
  { id: "e", kind: "accepted", title: "Three", credits: -1, proposalId: "p4", at: at(new Date(2026, 11, 3, 14, 0)) },
];

describe("ledger", () => {
  it("labels each kind of change", () => {
    expect(items.map(deltaLabel)).toEqual(["+3", "−1", "0 · rejected", "−2", "−1"]);
  });

  it("sums only today's accepted pieces", () => {
    expect(spentToday(items, now)).toBe(2);
    expect(spentToday([], now)).toBe(0);
  });

  it("sorts newest first without touching the input", () => {
    const copy = [...items];
    expect(newestFirst(items).map((x) => x.id)).toEqual(["e", "c", "b", "a", "d"]);
    expect(items).toEqual(copy);
  });

  it("filters by kind", () => {
    expect(filterLedger(items, "all")).toHaveLength(5);
    expect(filterLedger(items, "accepted").map((x) => x.id)).toEqual(["b", "d", "e"]);
    expect(filterLedger(items, "rejected").map((x) => x.id)).toEqual(["c"]);
    expect(filterLedger(items, "topup").map((x) => x.id)).toEqual(["a"]);
  });
});
