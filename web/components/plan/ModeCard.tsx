"use client";
import { useEffect, useRef, useState } from "react";
import { api, CHANNELS, type Channel, type Mode } from "@/lib/api";
import s from "../plan.module.css";

const MIN_BUDGET = 1;
const MAX_BUDGET = 20;
type Save = "idle" | "saving" | "saved" | "error";

export function ModeCard({ initial, spentToday }: { initial: Mode; spentToday: number }) {
  const [mode, setModeState] = useState<Mode>(initial);
  const [save, setSave] = useState<Save>("idle");
  const lastGood = useRef<Mode>(initial);
  const seq = useRef(0);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (savedTimer.current) clearTimeout(savedTimer.current); }, []);

  // Each change saves at once; only the newest answer may move the indicator or roll back.
  function commit(next: Mode) {
    setModeState(next);
    setSave("saving");
    const n = ++seq.current;
    if (savedTimer.current) clearTimeout(savedTimer.current);
    api.setMode(next).then(
      (m) => {
        if (n !== seq.current) return;
        lastGood.current = m;
        setModeState(m);
        setSave("saved");
        savedTimer.current = setTimeout(() => setSave("idle"), 1800);
      },
      () => {
        if (n !== seq.current) return;
        setModeState(lastGood.current);
        setSave("error");
      },
    );
  }

  const auto = mode.mode === "autopilot";
  const budget = Math.min(MAX_BUDGET, Math.max(MIN_BUDGET, mode.dailyBudget));
  const setBudget = (b: number) => commit({ ...mode, dailyBudget: Math.min(MAX_BUDGET, Math.max(MIN_BUDGET, b)) });
  const toggle = (c: Channel) => {
    const on = mode.channels.includes(c);
    if (on && mode.channels.length === 1) return;
    commit({ ...mode, channels: on ? mode.channels.filter((x) => x !== c) : [...mode.channels, c] });
  };
  const pct = Math.min(100, (spentToday / budget) * 100);

  return (
    <section className={`glass ${s.card} ${s.modeCard}`} aria-labelledby="mode-title">
      <div className={s.cardHead}>
        <p className="eyebrow" id="mode-title">Mode</p>
        <SaveTick state={save} />
      </div>

      <div className={s.segment} role="radiogroup" aria-label="Who posts">
        <span className={s.thumb} data-right={auto || undefined} aria-hidden />
        <button role="radio" aria-checked={!auto} className={s.segBtn} onClick={() => { if (auto) commit({ ...mode, mode: "approve" }); }}>
          I approve each one
        </button>
        <button role="radio" aria-checked={auto} className={s.segBtn} onClick={() => { if (!auto) commit({ ...mode, mode: "autopilot" }); }}>
          Autopilot
        </button>
      </div>

      <Reveal open={!auto}>
        <p className={`muted ${s.modeNote}`}>Nothing is posted until you press Accept.</p>
      </Reveal>

      <Reveal open={auto}>
        <div className={s.limits}>
          <div className={s.limitRow}>
            <div>
              <h3>Daily budget</h3>
              <p className="faint">Credits autopilot may spend per day</p>
            </div>
            <div className={s.stepper}>
              <button className="btn btn-small btn-quiet" onClick={() => setBudget(budget - 1)} disabled={budget <= MIN_BUDGET} aria-label="One credit less">
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2 6h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
              </button>
              <span className={`mono ${s.stepNum}`} aria-live="polite">{budget}</span>
              <button className="btn btn-small btn-quiet" onClick={() => setBudget(budget + 1)} disabled={budget >= MAX_BUDGET} aria-label="One credit more">
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2 6h8M6 2v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
              </button>
            </div>
          </div>

          <div className={s.spent}>
            <p>
              Spent today: <span className="mono">{spentToday}</span> of <span className="mono">{budget}</span> credits
            </p>
            <div className="score-track" aria-hidden>
              <div className={`score-fill ${spentToday >= budget ? "is-high" : ""}`} style={{ width: `${pct}%` }} />
            </div>
          </div>

          <div>
            <h3>Allowed channels</h3>
            <div className={s.chips}>
              {CHANNELS.map((c) => {
                const on = mode.channels.includes(c.id);
                const last = on && mode.channels.length === 1;
                return (
                  <button
                    key={c.id}
                    className={`chip ${on ? "is-live" : ""} ${s.chipBtn}`}
                    aria-pressed={on}
                    aria-disabled={last || undefined}
                    title={last ? "Keep at least one channel on" : undefined}
                    onClick={() => toggle(c.id)}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className={`muted ${s.modeNote}`}>Autopilot posts only inside these limits. Anything outside waits for you.</p>
        </div>
      </Reveal>
    </section>
  );
}

function Reveal({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div className={`${s.reveal} ${open ? s.revealOpen : ""}`} inert={!open} aria-hidden={!open}>
      <div className={s.revealInner}>{children}</div>
    </div>
  );
}

function SaveTick({ state }: { state: Save }) {
  return (
    <span className={`${s.save} ${state === "idle" ? s.saveHidden : ""}`} role="status" aria-live="polite">
      {state === "saving" && <span className="faint">Saving</span>}
      {state === "saved" && (
        <>
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2.5 6.4l2.2 2.1L9.6 3.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Saved
        </>
      )}
      {state === "error" && <span className={s.saveErr}>Not saved. Try again.</span>}
    </span>
  );
}
