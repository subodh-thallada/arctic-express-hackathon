"use client";
// MONITORS, a page of the side panel (168): the Monitors the canvas shows, each with its target, how often it
// is checked and what the last check found, the Intelligence row it was started from, and the trend bars.
// Same data as the canvas; no new backend.
import glass from "@/kit/Glass.module.css";
import eyebrow from "@/kit/Eyebrow.module.css";
import s from "@/components/canvas/canvas.module.css";
import { monitorLine, SourceMark, TrendRows } from "@/components/canvas/Canvas";
import type { CanvasData } from "@/components/canvas/useCanvasData";
import { EVERY, plainTarget, sourceRow } from "./monitors";

export function MonitorsPage({ data }: { data: CanvasData | null }) {
  const on = (data?.watches ?? []).filter((w) => w.on);
  return (
    <section aria-label="Monitors" style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 880, margin: "0 auto", padding: "48px 24px" }}>
      <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>Monitors</h1>
      {!on.length && <p style={{ margin: 0, opacity: 0.6 }}>No Monitors yet. Kairos sets them up after it reads your website.</p>}
      {!!on.length && (
        <div className={glass.glass} style={{ display: "flex", flexDirection: "column", padding: "4px 0" }}>
          {on.map((w, i) => {
            const { line, fired } = monitorLine(w, data?.activity ?? []);
            const from = sourceRow(w, data?.knowledge ?? []);
            return (
              <div key={w.id} style={{ display: "grid", gridTemplateColumns: "24px minmax(0, 1fr) auto", alignItems: "center", columnGap: 14, padding: "14px 20px", borderTop: i ? "1px solid var(--hairline)" : undefined }}>
                <SourceMark w={w} size={20} />
                <div style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
                  <b style={{ fontWeight: 500 }}>{w.label}</b>
                  <span style={{ fontFamily: "var(--font-mono, ui-monospace, monospace)", fontSize: 12, opacity: 0.6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{plainTarget(w)}</span>
                  {from && <small style={{ opacity: 0.6 }}>from Intelligence · {from}</small>}
                </div>
                <span style={{ fontSize: 12, textAlign: "right", fontWeight: fired ? 600 : 400, opacity: fired ? 1 : 0.6 }}>{EVERY} · {line}</span>
              </div>
            );
          })}
        </div>
      )}
      <div className={`${glass.glass} ${s.patterns}`} style={{ position: "relative", display: "flex", flexDirection: "column" }} data-empty={on.some((w) => w.heat !== undefined) ? undefined : ""}>
        <div className={s.patHead}><b>Trending in your market</b><span className={s.patSub}>Kairos makes a video when one gets hot enough</span></div>
        <TrendRows watches={data?.watches ?? []} />
      </div>
      <span className={eyebrow.eyebrow} style={{ opacity: 0.5 }}>Checked by Keenable Monitors</span>
    </section>
  );
}
