"use client";
import { useCallback, useEffect, useState } from "react";
import { api, type Watch } from "@/lib/api";
import { Saved, Switch, WATCHES_CHANGED, errorText, useEnter, useSaved } from "./shared";
import s from "./company.module.css";

const GROUPS: { kind: Watch["kind"]; label: string }[] = [
  { kind: "competitor", label: "Competitors" },
  { kind: "topic", label: "Topics" },
  { kind: "community", label: "Communities" },
  { kind: "site", label: "Sites" },
];

export function WatchStep({ firstRun, onNext }: { firstRun: boolean; onNext: () => void }) {
  const [watches, setWatches] = useState<Watch[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, flash] = useSaved();

  const load = useCallback(() => {
    setLoadError(null);
    api.getWatches().then(setWatches).catch((e: unknown) => setLoadError(errorText(e)));
  }, []);
  useEffect(() => {
    load();
    window.addEventListener(WATCHES_CHANGED, load);
    window.addEventListener("workspace-changed", load);
    return () => {
      window.removeEventListener(WATCHES_CHANGED, load);
      window.removeEventListener("workspace-changed", load);
    };
  }, [load]);

  useEnter(onNext);

  const toggle = (id: string, on: boolean) => {
    const before = watches;
    setWatches((ws) => ws?.map((w) => (w.id === id ? { ...w, on } : w)) ?? ws);
    setError(null);
    api
      .setWatch(id, on)
      .then((ws) => {
        setWatches(ws);
        flash();
        window.dispatchEvent(new Event(WATCHES_CHANGED));
      })
      .catch((e: unknown) => {
        setWatches(before);
        setError(errorText(e));
      });
  };

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t || adding) return;
    setAdding(true);
    setError(null);
    api
      .addWatch(t)
      .then((ws) => {
        setWatches(ws);
        setDraft("");
        flash();
        window.dispatchEvent(new Event(WATCHES_CHANGED));
      })
      .catch((err: unknown) => setError(errorText(err)))
      .finally(() => setAdding(false));
  };

  return (
    <div className={s.step}>
      <header className={s.head}>
        <h1>Pick what Kairos watches.</h1>
        <p className="muted">Switch anything off, or add a site or a topic.</p>
      </header>

      <form className={s.addRow} onSubmit={add} noValidate>
        <input
          className={`input ${s.big}`}
          value={draft}
          placeholder="Add a site or a topic"
          aria-label="Add a site or a topic"
          autoCapitalize="none"
          spellCheck={false}
          disabled={adding}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className="btn btn-big" disabled={!draft.trim() || adding}>
          {adding ? "Adding" : "Add"}
        </button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}

      {loadError && (
        <div className="error" role="alert">
          We could not load the watch list. {loadError}{" "}
          <button type="button" className="btn btn-small" onClick={load}>Try again</button>
        </div>
      )}
      {!watches && !loadError && <div className="state"><span className="spinner" aria-label="Loading" /></div>}
      {watches && watches.length === 0 && <p className="muted">Nothing on the list yet. Add a site or a topic above.</p>}

      {watches && watches.length > 0 && (
        <div className={s.card}>
          {GROUPS.map((g) => {
            const items = watches.filter((w) => w.kind === g.kind);
            if (!items.length) return null;
            return (
              <section key={g.kind} className={s.group} aria-label={g.label}>
                <h2 className="eyebrow">{g.label}</h2>
                <ul className={s.rows}>
                  {items.map((w) => (
                    <li key={w.id} className={`${s.row} ${w.on ? "" : s.off}`}>
                      <span className={s.rowText}>
                        <span>{w.label}</span>
                        {w.target !== w.label && <span className={`mono ${s.target}`}>{w.target}</span>}
                      </span>
                      <Switch on={w.on} label={`Watch ${w.label}`} onChange={(on) => toggle(w.id, on)} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <div className={s.footer}>
        <div />
        <div className={s.footerActions}>
          {!firstRun && <Saved show={saved} />}
          <button type="button" className="btn btn-primary btn-big" onClick={onNext}>
            Next <kbd className={s.kbdOnInk}>↵</kbd>
          </button>
        </div>
      </div>
    </div>
  );
}
