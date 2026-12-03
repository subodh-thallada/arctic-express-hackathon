import { describe, expect, it } from "vitest";
import { SUBSCRIPTION, autopilotPlan, priceLine } from "./plans";

describe("the plans", () => {
  it("names an Autopilot tier that is one of the plans", () => expect(SUBSCRIPTION.plans.map((p) => p.id)).toContain(SUBSCRIPTION.autopilot));
  it("writes a price the short way", () => expect(priceLine(autopilotPlan())).toBe("€149 / month"));
  it("orders the plans by price", () => {
    const prices = SUBSCRIPTION.plans.map((p) => p.price);
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);
  });
  it("gives every plan four points and never mentions the notch", () => {
    for (const p of SUBSCRIPTION.plans) {
      expect(p.points).toHaveLength(4);
      expect(p.points.join(" ")).not.toMatch(/notch/i);
    }
  });
});
