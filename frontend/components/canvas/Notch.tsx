"use client";
import { useMemo, useState } from "react";
import { api, type ActivityEvent, type Mode, type Proposal } from "@/lib/api";
import s from "./canvas.module.css";

// The notch is the one place that asks for attention: quiet while the agents watch, open when a
// pack waits for a yes, and a short notice when Autopilot posted on its own.
export function Notch({
  proposals,
  activity,
  mode,
  sources,
  onShow,
  onChanged,
}: {
  proposals: Proposal[];
  activity: ActivityEvent[];
  mode: Mode | null;
  sources: number;
  onShow: (proposalId: string) => void;
  onChanged: () => void;
}) {
  const [later, setLater] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const waiting = useMemo(
    () => proposals.filter((p) => p.status === "draft" && !later.has(p.id)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [proposals, later],
  );
  const posted = useMemo(
    () => proposals.filter((p) => p.autopilot && p.status === "published").sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0],
    [proposals],
  );
  const last = activity[activity.length - 1];
  const top = waiting[0];

  if (mode?.paused)
    return (
      <div className={s.notch} data-state="quiet" role="status">
        <span className={s.notchDot} data-tone="off" /> Paused. Nothing is watched, drafted or posted.
      </div>
    );

  if (top) {
    const approve = () => {
      setBusy(true);
      setError(null);
      api
        .accept(top.id)
        .then(() => {
          window.dispatchEvent(new Event("wallet-changed"));
          onChanged();
        })
        .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
        .finally(() => setBusy(false));
    };
    return (
      <div className={s.notch} data-state="alert" role="alert">
        <button type="button" className={s.notchBody} onClick={() => onShow(top.id)} title="Show it on the canvas">
          <span className={s.notchDot} data-tone="hot" />
          <span className={s.notchText}>
            <span className={s.notchLabel}>Pack ready{waiting.length > 1 ? ` · ${waiting.length} waiting` : ""}</span>
            <span className={s.notchTitle}>{top.title}</span>
          </span>
          <span className={`mono ${s.notchScore}`}>{top.score}</span>
        </button>
        <button type="button" className={s.lime} disabled={busy} onClick={approve}>
          {busy ? "Approving" : `Approve · ${top.priceCredits} credit${top.priceCredits === 1 ? "" : "s"}`}
        </button>
        <button type="button" className={s.dark} onClick={() => setLater((l) => new Set(l).add(top.id))}>
          Later
        </button>
        {error && <span className={s.notchError}>{error}</span>}
      </div>
    );
  }

  if (posted && mode?.mode === "autopilot")
    return (
      <div className={s.notch} data-state="notice" role="status">
        <button type="button" className={s.notchBody} onClick={() => onShow(posted.id)}>
          <span className={s.notchDot} data-tone="done" />
          <span className={s.notchText}>
            <span className={s.notchLabel}>Autopilot posted</span>
            <span className={s.notchTitle}>{posted.title}</span>
          </span>
        </button>
      </div>
    );

  return (
    <div className={s.notch} data-state="quiet" role="status" aria-live="polite">
      <span className={s.notchDot} data-tone="live" />
      <span className={s.notchQuiet}>
        Watching {sources} source{sources === 1 ? "" : "s"}
        {last ? <span className={s.notchLast}> · {last.agent}: {last.note || last.action}</span> : null}
      </span>
    </div>
  );
}
