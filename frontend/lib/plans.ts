// SAMPLE: the plans, prices and this month's usage, as the team set them for the demo (2026-12-03). Nothing
// here is read from CREEM; change the values in this one object.
export type Plan = { id: string; name: string; price: number; videos: number; points: string[] };

export const SUBSCRIPTION = {
  currency: "€",
  per: "month",
  current: "growth",
  renews: "1 Jan",
  used: 5,
  billing: "Billing by CREEM",
  plans: [
    { id: "starter", name: "Starter", price: 49, videos: 4, points: ["4 videos a month", "3 monitors", "LinkedIn + Instagram", "Review mode: you approve each post"] },
    { id: "growth", name: "Growth", price: 149, videos: 12, points: ["12 videos a month", "10 monitors", "Autopilot included", "The notch on your Mac"] },
    { id: "agency", name: "Agency", price: 399, videos: 40, points: ["40 videos a month", "Unlimited monitors", "5 brands", "Priority rendering"] },
  ] as Plan[],
  // The workspace shown before a website is entered.
  workspace: { name: "Keenable", domain: "keenable.ai" },
};

export const currentPlan = (): Plan => SUBSCRIPTION.plans.find((p) => p.id === SUBSCRIPTION.current) ?? SUBSCRIPTION.plans[0];
/** "€149 / month" */
export const priceLine = (p: Plan) => `${SUBSCRIPTION.currency}${p.price} / ${SUBSCRIPTION.per}`;
/** The share of the month's videos already used, 0 to 1. */
export const usedShare = (used = SUBSCRIPTION.used, plan = currentPlan()) => (plan.videos > 0 ? Math.min(1, Math.max(0, used / plan.videos)) : 0);
