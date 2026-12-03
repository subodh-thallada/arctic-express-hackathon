"use client";
// MONITORS, a page of the side panel (168): the Monitors the canvas shows as calm rows, each with how often it
// is checked and what the last check found, and where it came from; a second tab holds the trend bars. The
// shape borrows the slim header and status rows of the earlier shell (169). Same data as the canvas.
import { useState } from "react";
import s from "@/components/canvas/canvas.module.css";
import { monitorLine, SourceMark, TrendRows } from "@/components/canvas/Canvas";
import type { CanvasData } from "@/components/canvas/useCanvasData";
import { EVERY, plainTarget, sourceRow } from "./monitors";
import { PageHeader } from "./PageHeader";

const TABS = ["Monitors", "Trending"] as const;
const mono = { fontFamily: "var(--font-mono, ui-monospace, monospace)", fontSize: 12 } as const;

export function MonitorsPage({ data }: { data: CanvasData | null }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Monitors");
  const on = (data?.watches ?? []).filter((w) => w.on);
  return (
    <section aria-label="Monitors" style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 960, padding: "16px 28px 48px" }}>
      <PageHeader title="Monitors" count={on.length ? String(on.length) : undefined} tabs={TABS} tab={tab} onTab={setTab} />
      {tab === "Monitors" && !on.length && <p style={{ margin: "8px 4px", opacity: 0.55 }}>No Monitors yet. Kairos sets them up after it reads your website.</p>}
      {tab === "Monitors" && on.map((w) => {
        const { line, fired } = monitorLine(w, data?.activity ?? []);
        const from = sourceRow(w, data?.knowledge ?? []);
        return (
          <div key={w.id} style={{ display: "grid", gridTemplateColumns: "20px minmax(0, 1fr)", columnGap: 12, rowGap: 4, padding: "12px 4px", borderBottom: "1px solid var(--hairline)" }}>
            <SourceMark w={w} size={18} />
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, minWidth: 0 }}>
              <b style={{ fontWeight: 500, whiteSpace: "nowrap" }}>{w.label}</b>
              <span style={{ fontSize: 12, whiteSpace: "nowrap", fontWeight: fired ? 600 : 400, opacity: fired ? 0.9 : 0.5 }}>{EVERY} · {line}</span>
            </div>
            <span />
            <span style={{ display: "flex", gap: 10, minWidth: 0, opacity: 0.5, fontSize: 12 }}>
              <span style={{ ...mono, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{plainTarget(w)}</span>
              {from && <span style={{ whiteSpace: "nowrap" }}>from {from}</span>}
            </span>
          </div>
        );
      })}
      {tab === "Trending" && (
        <div className={s.patterns} style={{ position: "relative", display: "flex", flexDirection: "column", background: "none", boxShadow: "none" }} data-empty={on.some((w) => w.heat !== undefined) ? undefined : ""}>
          <div className={s.patHead}><b>Trending in your market</b><span className={s.patSub}>Kairos makes a video when one gets hot enough</span></div>
          <TrendRows watches={data?.watches ?? []} />
        </div>
      )}
    </section>
  );
}
