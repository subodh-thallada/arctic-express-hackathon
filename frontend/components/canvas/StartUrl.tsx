"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, type Workspace } from "@/lib/api";
import s from "./kairos.module.css";

// The first screen: one website in. Kairos reads it, then the canvas builds itself.
export function StartUrl() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [examples, setExamples] = useState<Workspace[]>([]);
  const [credits, setCredits] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getWorkspaces().then((w) => setExamples(w.list)).catch(() => null);
    api.getWallet().then((w) => setCredits(w.credits)).catch(() => null);
  }, []);

  const start = async (pick?: Workspace) => {
    const raw = pick ? pick.url : url.trim();
    if (!raw || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (pick) await api.selectWorkspace(pick.id);
      else await api.saveCompany(await api.readSite(raw));
      router.push("/canvas?build=1");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  return (
    <div className={s.root}>
      <main className={s.canvas}>
        <div className={`${s.pill} ${s.pillBrand} ${s.glassLight}`}>
          <span className={s.name}>Kairos</span>
          <span className={s.pillSep} aria-hidden />
          <span className={`${s.ws} ${s.muted}`}>new workspace</span>
        </div>
        <div className={`${s.pill} ${s.pillCredits} ${s.glassLight}`}>
          <span className={s.dot} aria-hidden />
          <span className={s.count}>{credits ?? 0} credits</span>
          <span className={`${s.free} ${s.muted}`}>looking is free</span>
        </div>

        <div className={s.stack}>
          <section className={s.startCard}>
            <span className={`${s.label} ${s.mono} ${s.muted}`}>Start</span>
            <h1>First to spot. Fastest to post.</h1>
            <p className={`${s.lede} ${s.muted}`}>Paste your website. Kairos reads it, watches your market, and makes the video the moment something moves.</p>
            <form
              className={s.startRow}
              onSubmit={(e) => {
                e.preventDefault();
                void start();
              }}
            >
              <input
                className={s.field}
                autoFocus
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="yourcompany.com"
                aria-label="Company website"
                autoCapitalize="none"
                spellCheck={false}
                disabled={busy}
              />
              <button type="submit" className={s.startBtn} disabled={busy || !url.trim()}>
                {busy ? "Reading" : "Read my site"} <span aria-hidden>→</span>
              </button>
            </form>
            {error ? <p className={`${s.fine} ${s.err}`} role="alert">{error}</p> : <p className={`${s.fine} ${s.muted}`}>You approve every post. You pay only for a yes.</p>}
            {examples.length > 0 && (
              <div className={s.examples}>
                <span className={s.muted}>Or try</span>
                {examples.map((w) => (
                  <button key={w.id} type="button" disabled={busy} onClick={() => void start(w)}>{w.url.replace(/^https?:\/\/(www\.)?/, "")}</button>
                ))}
              </div>
            )}
          </section>

          <svg className={s.connector} viewBox="0 0 640 64" width="640" height="64" aria-hidden>
            <path d="M320 0 C320 40 192 24 192 64" fill="none" stroke="rgba(18,19,23,.35)" strokeWidth="2" strokeDasharray="7 7" strokeLinecap="round" />
            <circle cx="320" cy="0" r="6" fill="#fff" stroke="rgba(18,19,23,.35)" strokeWidth="2" />
            <circle cx="192" cy="64" r="6" fill="#fff" stroke="rgba(18,19,23,.35)" strokeWidth="2" />
          </svg>
          <div className={s.chips} aria-hidden>
            <div className={`${s.startChip} ${s.glassLight} ${s.mono}`}>Company</div>
            <div className={`${s.startChip} ${s.glassLight} ${s.mono}`}>Watching</div>
            <div className={`${s.startChip} ${s.glassLight} ${s.mono}`}>Video</div>
          </div>
        </div>

        <div className={`${s.startDock} ${s.glassLight}`} aria-disabled>
          <div className={s.tool}><svg viewBox="0 0 24 24"><path d="M5.5 4.5l13 5.6-5.4 1.9-1.9 5.5z" /></svg></div>
          <div className={s.tool}><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" /><path d="M12 8.5v7M8.5 12h7" /></svg></div>
          <div className={s.tool}><svg viewBox="0 0 24 24"><path d="M7 3.5h7l4 4v13H7z" /><path d="M14 3.5v4h4" /></svg></div>
          <div className={s.tool}><svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4" /></svg></div>
        </div>
        <div className={`${s.dockCaption} ${s.mono}`}>Tools unlock after the first read</div>
      </main>
    </div>
  );
}
