"use client";
// Composition adapted from many-minions' Work page (headline, one composer box with chips along its
// lower edge and a round send button, a soft light under the box, "Start from" below); see README.
import { useEffect, useRef, useState } from "react";
import { api, CHANNELS, type Channel, type Company, type Mode, type Workspace } from "@/lib/api";
import s from "./start.module.css";

const SHORT: Record<Channel, string> = { linkedin: "LinkedIn", x: "X", tiktok: "TikTok", instagram: "Reels", youtube: "Shorts" };

// Our mark in place of a cast: five dots for the five agents, the first one working.
export function AgentDots() {
  return (
    <span className={s.dots} aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => <span key={i} className={i === 0 ? s.dotLive : s.dot} />)}
    </span>
  );
}

export function StartComposer({ company, onStarted }: { company?: Company | null; onStarted?: () => void }) {
  const [url, setUrl] = useState(company?.url ?? "");
  const [mode, setMode] = useState<Mode | null>(null);
  const [auto, setAuto] = useState(false);
  const [channels, setChannels] = useState<Channel[]>(["linkedin", "x", "tiktok"]);
  const [examples, setExamples] = useState<Workspace[]>([]);
  const [picked, setPicked] = useState<Workspace | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (company?.url) setUrl((u) => u || company.url);
  }, [company]);

  useEffect(() => {
    api.getWorkspaces().then((w) => setExamples(w.list)).catch(() => setExamples([]));
    api.getMode().then((m) => { setMode(m); setAuto(m.mode === "autopilot"); if (m.channels.length) setChannels(m.channels); }).catch(() => setMode(null));
  }, []);

  const toggle = (c: Channel) => setChannels((cs) => (cs.includes(c) ? cs.filter((x) => x !== c) : [...cs, c]));

  const start = async () => {
    const raw = url.trim();
    if (!raw || busy) return;
    setBusy(true);
    setErr(null);
    try {
      if (picked && raw === picked.url) {
        // A ready sample workspace: its company card is already filled in.
        await api.selectWorkspace(picked.id);
      } else {
        const c = await api.readSite(/^https?:\/\//.test(raw) ? raw : `https://${raw}`);
        await api.saveCompany(c);
      }
      const base = mode ?? (await api.getMode());
      await api.setMode({ ...base, mode: auto ? "autopilot" : "approve", channels: channels.length ? channels : base.channels });
      localStorage.removeItem("kairos-auto-sample"); // a company the user chose, not the stand-in
      window.dispatchEvent(new Event("wallet-changed"));
      if (picked && raw === picked.url) window.dispatchEvent(new Event("workspace-changed"));
      onStarted?.();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not read that site.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={s.page}>
      <div className={s.column}>
        <div className={s.greeting}>
          <AgentDots />
          <h1 className={s.question}>{company ? `Kairos is watching for ${company.name}.` : "What should Kairos watch?"}</h1>
        </div>
        <form className={s.boxWrap} onSubmit={(e) => { e.preventDefault(); start(); }}>
          <span className={s.glow} aria-hidden />
          <div className={s.box}>
            <textarea
              ref={box}
              className={s.input}
              value={url}
              rows={2}
              onChange={(e) => { setUrl(e.target.value); setPicked(null); }}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); start(); } }}
              placeholder="Paste your website, e.g. yourstartup.com"
              aria-label="Your website"
              autoFocus={!company}
              spellCheck={false}
            />
            <div className={s.chips}>
              <button type="button" className={s.chip} onClick={() => setAuto((a) => !a)} aria-pressed={auto} title="Review each pack, or let Autopilot post inside your limits">
                {auto ? "Autopilot" : "Review each one"} <span className={s.caret}>⌄</span>
              </button>
              {CHANNELS.map((c) => (
                <button key={c.id} type="button" className={`${s.chip} ${channels.includes(c.id) ? s.chipOn : ""}`} aria-pressed={channels.includes(c.id)} onClick={() => toggle(c.id)}>
                  {channels.includes(c.id) ? "✓ " : ""}{SHORT[c.id]}
                </button>
              ))}
              <button type="submit" className={s.send} disabled={!url.trim() || busy} aria-label={company ? "Read the site again" : "Start watching"} title="Start watching">
                {busy ? <span className="spinner" /> : <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </button>
            </div>
          </div>
          <p className={s.under}>
            {busy ? "Reading the site…" : "We read the site and fill in your company. You can edit everything. Press Enter to start watching."}
          </p>
        </form>
        {err && <p className="error" role="alert">{err}</p>}
        {examples.length > 0 && (
          <div className={s.from}>
            <p className={s.fromLabel}>Start from</p>
            <ul>
              {examples.map((w) => (
                <li key={w.id}>
                  <button type="button" className={s.fromItem} onClick={() => { setUrl(w.url); setPicked(w); box.current?.focus(); }}>
                    <span className={s.fromIcon} aria-hidden>↻</span>
                    Watch the market for <b>{w.name}</b> <span className={s.fromUrl}>{w.url.replace(/^https?:\/\//, "")}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
