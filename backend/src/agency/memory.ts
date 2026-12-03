/** The two per-company records the Kairos screens read back: the credit ledger and what the agency learned. */
import { store } from "../store";
import type { LedgerItem, Learning } from "../types";
import { newId, now } from "../util";

export async function learn(brandId: string, from: Learning["from"], text: string, dropId?: string): Promise<void> {
  await store().learnings.insert({ id: newId("lrn"), brandId, from, text, dropId, at: now() });
}

/** One line per proposal and kind (or per checkout), so a retried accept or a redelivered webhook never writes two. */
export async function ledger(item: Omit<LedgerItem, "id" | "at">, key?: string): Promise<void> {
  const id = key ?? (item.proposalId ? `${item.kind}:${item.proposalId}` : newId("led"));
  const prev = await store().ledger.get(id);
  await store().ledger.upsert({ ...item, id, at: prev?.at ?? now() });
}
