"use client";
import { useCallback, useEffect, useState } from "react";
import { api, type Watch } from "@/lib/api";
import s from "./watch.module.css";

// The setup screen fires this after it changes a watch, so the two lists never disagree.
const WATCHES_CHANGED = "watches-changed";

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function WatchChips() {
  const [watches, setWatches] = useState<Watch[] | null>(null);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api.getWatches().then(setWatches).catch((e: unknown) => setError(errorText(e)));
  }, []);
  useEffect(() => {
    load();
    window.addEventListener("workspace-changed", load);
    window.addEventListener(WATCHES_CHANGED, load);
    return () => {
      window.removeEventListener("workspace-changed", load);
      window.removeEventListener(WATCHES_CHANGED, load);
    };
  }, [load]);

  const toggle = (id: string, on: boolean) => {
    const before = watches;
    setWatches((ws) => ws?.map((w) => (w.id === id ? { ...w, on } : w)) ?? ws);
    setError(null);
    api
      .setWatch(id, on)
      .then(setWatches)
      .catch((e: unknown) => {
        setWatches(before);
        setError(errorText(e));
      });
  };

  const add = () => {
    const t = draft.trim();
    if (!t || adding) return;
    setAdding(true);
    setError(null);
    api
      .addWatch(t)
      .then((ws) => {
        setWatches(ws);
        setDraft("");
      })
      .catch((e: unknown) => setError(errorText(e)))
      .finally(() => setAdding(false));
  };

  const on = watches?.filter((w) => w.on).length ?? 0;
  // Sites the agents found on their own would fill the row; they stay one click away on Company.
  const sites = watches?.filter((w) => w.kind === "site" && !w.addedByUser) ?? [];
  const shown = watches?.filter((w) => !(w.kind === "site" && !w.addedByUser));

  return (
    <div className={s.row} aria-label="What Kairos watches" role="group">
      <span className={s.label}>Watching {watches ? on : "…"}</span>
      {shown?.map((w) =>
        w.on ? (
          <span key={w.id} className={s.chip} title={w.target}>
            <span className={s.text}>{w.label}</span>
            <button type="button" className={s.x} onClick={() => toggle(w.id, false)} aria-label={`Stop watching ${w.label}`}>
              ×
            </button>
          </span>
        ) : (
          <button
            key={w.id}
            type="button"
            className={`${s.chip} ${s.off}`}
            onClick={() => toggle(w.id, true)}
            title={`Switched off. Click to watch ${w.label} again.`}
            aria-label={`Watch ${w.label} again`}
          >
            <span className={s.text}>{w.label}</span>
          </button>
        ),
      )}
      {sites.length > 0 && (
        <a href="/company?step=2" className={s.more} title="The source sites the agents found">
          + {sites.filter((w) => w.on).length} source sites
        </a>
      )}
      <input
        className={s.add}
        value={draft}
        placeholder="+ site or topic"
        aria-label="Add a site or a topic to watch"
        autoCapitalize="none"
        spellCheck={false}
        disabled={adding}
        onChange={(e) => {
          setDraft(e.target.value);
          if (error) setError(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add();
          } else if (e.key === "Escape") {
            setDraft("");
          }
        }}
      />
      {error && (
        <span className={s.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
