"use client";
// MONITORS, a page of the side panel (168): each Monitor the canvas shows as one card: what it watches, where
// it came from, how hot its trend is against the line, and what the last check found. Under them, the same
// trend rows as the canvas panel. Same data as the canvas.
import { useState, type CSSProperties } from "react";
import s from "@/components/canvas/canvas.module.css";
import { monitorLine, SourceMark, TrendRows } from "@/components/canvas/Canvas";
import type { CanvasData } from "@/components/canvas/useCanvasData";
import { fromLabel, monitorStatus } from "@/components/shell/monitorCard";
import shell from "@/components/shell/shell.module.css";
import { THRESHOLD } from "@/lib/api";
import { plainTarget, previewWatches, READY, sourceRow } from "./monitors";
import { PageHeader } from "./PageHeader";

const TABS = ["Monitors", "Trending"] as const;

export function MonitorsPage({ data }: { data: CanvasData | null }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Monitors");
  const live = (data?.watches ?? []).filter((w) => w.on);
  const waiting = !live.length;
  const on = waiting ? previewWatches() : live;
  const trending = (
    <section className={shell.block} style={{ "--i": tab === "Monitors" ? on.length : 0 } as CSSProperties} data-waiting={waiting ? "" : undefined}>
      <div className={s.patterns} style={{ position: "relative", padding: 0, background: "none", boxShadow: "none" }}>
        <div className={s.patHead}><b>Trending in your market</b><span className={s.patSub}>Kairos makes a video when one gets hot enough</span></div>
        <TrendRows watches={on} />
      </div>
    </section>
  );
  return (
    <section aria-label="Monitors" className={shell.stack}>
      <PageHeader title="Monitors" count={on.length ? String(on.length) : undefined} tabs={TABS} tab={tab} onTab={setTab} />
      {tab === "Monitors" && (
        <ul className={shell.mons}>
          {on.map((w, i) => {
            const st = monitorStatus(waiting ? { line: READY, fired: false } : monitorLine(w, data?.activity ?? []), waiting);
            const from = sourceRow(w, data?.knowledge ?? []);
            return (
              <li key={w.id} className={shell.mon} style={{ "--i": i } as CSSProperties}>
                <span className={shell.monLogo}><SourceMark w={w} size={20} /></span>
                <div className={shell.monMain}>
                  <b>{w.label}</b>
                  <span className={shell.monLink}>{plainTarget(w)}</span>
                </div>
                {from && <span className={shell.monFrom} title={`Started from what Kairos learned: ${from}`}>from: {fromLabel(from)}</span>}
                {w.heat !== undefined && (
                  <span className={shell.heat} title={`Heat ${Math.round(w.heat)} of 100; a video is made over ${THRESHOLD.propose}`}>
                    <i style={{ transform: `scaleX(${Math.min(100, Math.max(0, w.heat)) / 100})` }} />
                    <u style={{ left: `${THRESHOLD.propose}%` }} />
                  </span>
                )}
                <div className={shell.monState}>
                  <span className={shell.state} data-fired={st.fired ? "" : undefined}>{!st.fired && <i />}{st.pill}</span>
                  <small>{st.under}</small>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {trending}
    </section>
  );
}
