// SAMPLE: the three tiers and their prices, as the team set them for the demo (2026-12-03). Nothing here is
// read from CREEM; change the values in this one object. What the workspace really has (its plan, its credits,
// its ledger) comes from the wallet call, never from here.
export type Plan = { id: string; name: string; price: number; videos: number; who: string; points: string[]; act: string };

export const SUBSCRIPTION = {
  currency: "€",
  per: "month",
  autopilot: "growth",
  billing: "Billing by CREEM",
  plans: [
    { id: "starter", name: "Starter", price: 49, videos: 4, who: "For a founder posting alone", points: ["4 videos a month", "3 monitors", "LinkedIn and Instagram", "You approve every post"], act: "Switch to Starter" },
    // The tier the backend's Autopilot plan stands for (the CREEM product "Agency Autopilot").
    { id: "growth", name: "Growth", price: 149, videos: 12, who: "For a team that wants it to run by itself", points: ["12 videos a month", "10 monitors", "Autopilot: posts without asking", "Posts to LinkedIn and Instagram"], act: "Subscribe to Autopilot" },
    { id: "agency", name: "Agency", price: 399, videos: 40, who: "For agencies running several brands", points: ["40 videos a month", "Unlimited monitors", "5 brands", "Priority rendering"], act: "Upgrade" },
  ] as Plan[],
  // The workspace shown before a website is entered.
  workspace: { name: "Keenable", domain: "keenable.ai" },
};

export const autopilotPlan = (): Plan => SUBSCRIPTION.plans.find((p) => p.id === SUBSCRIPTION.autopilot) ?? SUBSCRIPTION.plans[0];
/** "€149 / month" */
export const priceLine = (p: Plan) => `${SUBSCRIPTION.currency}${p.price} / ${SUBSCRIPTION.per}`;
