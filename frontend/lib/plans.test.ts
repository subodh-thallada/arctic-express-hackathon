import { describe, expect, it } from "vitest";
import { SUBSCRIPTION, currentPlan, priceLine, usedShare } from "./plans";

describe("the plans", () => {
  it("names a current plan that is one of the plans", () => expect(SUBSCRIPTION.plans.map((p) => p.id)).toContain(SUBSCRIPTION.current));
  it("writes a price the short way", () => expect(priceLine(currentPlan())).toBe("€149 / month"));
  it("keeps the usage bar between empty and full", () => {
    expect(usedShare(5, currentPlan())).toBeCloseTo(5 / 12);
    expect(usedShare(99, currentPlan())).toBe(1);
    expect(usedShare(-1, currentPlan())).toBe(0);
  });
  it("orders the plans by price", () => {
    const prices = SUBSCRIPTION.plans.map((p) => p.price);
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);
  });
});
