"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { LedgerItem } from "@/lib/api";
import { deltaLabel, filterLedger, newestFirst, shortTime, type LedgerFilter } from "./ledger";
import s from "./plan.module.css";

const FILTERS: { id: LedgerFilter; label: string; empty: string }[] = [
  { id: "all", label: "All", empty: "Nothing yet. Accepted pieces show up here." },
  { id: "accepted", label: "Accepted", empty: "Nothing accepted yet. Accepted pieces show up here." },
  { id: "rejected", label: "Rejected", empty: "Nothing rejected yet." },
  { id: "topup", label: "Top-ups", empty: "No top-ups yet." },
];

export function History({ items }: { items: LedgerItem[] }) {
  const [filter, setFilter] = useState<LedgerFilter>("all");
  const sorted = useMemo(() => newestFirst(items), [items]);
  const shown = filterLedger(sorted, filter);
  const empty = FILTERS.find((f) => f.id === filter)!.empty;

  return (
    <section className={`glass ${s.card}`} aria-labelledby="history-title">
      <div className={s.cardHead}>
        <p className="eyebrow" id="history-title">History</p>
        {items.length > 4 && <div className={s.filters} role="group" aria-label="Show">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              className={`chip ${filter === f.id ? "is-live" : ""} ${s.chipBtn}`}
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>}
      </div>

      {shown.length === 0 ? (
        <p className={`muted ${s.empty}`}>{empty}</p>
      ) : (
        <ul className={s.rows}>
          {shown.map((it) => (
            <li key={it.id} className={s.row}>
              <span className={`${s.kindDot} ${s[`kind_${it.kind}`]}`} aria-hidden />
              <div className={s.rowMain}>
                {it.kind === "accepted" && it.proposalId ? (
                  <Link href={`/agents?p=${it.proposalId}`} className={s.rowTitle}>{it.title}</Link>
                ) : (
                  <span className={s.rowTitle}>{it.title}</span>
                )}
                <time className={`mono faint ${s.rowTime}`} dateTime={it.at}>{shortTime(it.at)}</time>
              </div>
              <span className={`mono ${s.delta} ${s[`delta_${it.kind}`]}`}>{deltaLabel(it)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
