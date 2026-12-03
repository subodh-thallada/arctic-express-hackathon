// What the Subscription page and the plan card read off the wallet (R4): the backend names the plan, counts the
// credits and lists the ledger; nothing here invents a number.
import type { LedgerItem } from "@/lib/api";

/** The backend calls the subscribed plan "Autopilot plan" (backend/src/http/contract.ts walletOf). */
export const isAutopilot = (plan: string | undefined) => /autopilot/i.test(plan ?? "");

/** A ledger line's amount as it is shown: a top-up adds, a yes takes, a no costs nothing. */
export function delta(i: LedgerItem): string {
  if (i.kind === "rejected" || i.credits === 0) return "0";
  return i.credits > 0 ? `+${i.credits}` : `−${Math.abs(i.credits)}`;
}

/** Sample mode answers a top-up with a "#…" address: a labelled TEST step on the page, never a real checkout. */
export const isTestStep = (checkoutUrl: string) => checkoutUrl.startsWith("#");

/** After a checkout opens elsewhere: read again every few seconds for a while, so the new credits show. */
export function watch(read: () => void, every = 3000, total = 60000): () => void {
  let left = Math.floor(total / every);
  const id = setInterval(() => {
    read();
    if (--left <= 0) clearInterval(id);
  }, every);
  return () => clearInterval(id);
}
