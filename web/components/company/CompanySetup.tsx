"use client";
import { Fragment, useEffect, useState } from "react";
import { CompanyStep } from "./CompanyStep";
import { PostStep } from "./PostStep";
import { WatchStep } from "./WatchStep";
import s from "./company.module.css";

const STEPS = ["Company", "What we watch", "How we post"] as const;

export function CompanySetup({ firstRun, onDone }: { firstRun: boolean; onDone?: () => void }) {
  // "/company?step=2" opens on the watch list (linked from the pipeline's watch row).
  const [step, setStep] = useState(0);
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get("step"));
    if (!firstRun && n >= 1 && n <= 3) setStep(n - 1);
  }, [firstRun]);
  // First run unlocks in order: step 2 needs a saved company, since that decides which watches exist.
  const [reached, setReached] = useState(firstRun ? 0 : STEPS.length - 1);
  const go = (n: number) => {
    setReached((r) => Math.max(r, n));
    setStep(n);
  };

  return (
    <div className={s.column}>
      <nav className={s.steps} aria-label="Setup steps">
        {STEPS.map((label, i) => (
          <Fragment key={label}>
            {i > 0 && <span className={s.sep} aria-hidden>·</span>}
            <button
              type="button"
              className={s.stepBtn}
              aria-current={i === step ? "step" : undefined}
              disabled={i > reached}
              onClick={() => setStep(i)}
            >
              <span className="mono">{i + 1}</span> {label}
            </button>
          </Fragment>
        ))}
      </nav>

      {step === 0 && <CompanyStep key="company" firstRun={firstRun} onNext={() => go(1)} onDone={onDone} />}
      {step === 1 && <WatchStep key="watch" firstRun={firstRun} onNext={() => go(2)} />}
      {step === 2 && <PostStep key="post" firstRun={firstRun} onDone={onDone} />}
    </div>
  );
}
