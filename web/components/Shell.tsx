"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, isSample, type Mode, type Workspace } from "@/lib/api";
import s from "./Shell.module.css";

// Screens call this after anything that moves credits or changes the mode, so the top bar follows.
export function notifyWallet() {
  window.dispatchEvent(new Event("wallet-changed"));
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [credits, setCredits] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [ws, setWs] = useState<{ active: string; list: Workspace[] } | null>(null);

  useEffect(() => {
    const load = () => {
      api.getWallet().then((w) => setCredits(w.credits)).catch(() => setCredits(null));
      api.getMode().then(setMode).catch(() => setMode(null));
      api.getWorkspaces().then(setWs).catch(() => setWs(null));
    };
    load();
    window.addEventListener("wallet-changed", load);
    window.addEventListener("workspace-changed", load);
    return () => {
      window.removeEventListener("wallet-changed", load);
      window.removeEventListener("workspace-changed", load);
    };
  }, []);

  const saveMode = (m: Mode) => {
    setMode(m);
    api.setMode(m).then(() => notifyWallet()).catch(() => api.getMode().then(setMode));
  };
  const pickWs = (id: string) =>
    api.selectWorkspace(id).then((w) => {
      setWs(w);
      window.dispatchEvent(new Event("workspace-changed"));
    });

  return (
    <>
      <header className={s.bar}>
        <Link href="/" className={s.word} aria-label="Kairos home">Kairos</Link>
        {ws && ws.list.length > 1 && (
          <label className={s.ws}>
            <span className="eyebrow">Workspace</span>
            <select value={ws.active} onChange={(e) => pickWs(e.target.value)} aria-label="Workspace">
              {!ws.active && <option value="">Choose…</option>}
              {ws.list.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </label>
        )}
        <div className={s.right}>
          {mode && (
            <>
              <button
                className={`${s.toggle} ${mode.paused ? s.toggleOnDanger : ""}`}
                aria-pressed={!!mode.paused}
                onClick={() => saveMode({ ...mode, paused: !mode.paused })}
                title="Pause everything: no watching, no drafts, no posts"
              >
                <span className={s.knob} /> {mode.paused ? "Paused" : "Pause all"}
              </button>
              <button
                className={`${s.toggle} ${mode.mode === "autopilot" ? s.toggleOn : ""}`}
                aria-pressed={mode.mode === "autopilot"}
                onClick={() => saveMode({ ...mode, mode: mode.mode === "autopilot" ? "approve" : "autopilot" })}
                title="Autopilot accepts and posts inside your daily budget and channels"
              >
                <span className={s.knob} /> Autopilot
              </button>
              {mode.mode === "autopilot" && (
                <Link href="/?plan=1" className={`chip mono ${s.budget}`} title="Change the daily budget and channels">
                  ≤ {mode.dailyBudget}/day
                </Link>
              )}
            </>
          )}
          {isSample && (
            <button
              className="badge"
              title="Everything on screen is sample data. Click to start the sample over."
              onClick={() => { api.resetSample(); window.location.href = "/"; }}
            >
              Sample · reset
            </button>
          )}
          <Link href="/?plan=1" className={s.credits}>
            <span className="mono">{credits ?? "–"}</span> credits
          </Link>
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}
