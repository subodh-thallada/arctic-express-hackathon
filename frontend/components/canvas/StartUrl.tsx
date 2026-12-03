"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, type Company, type Workspace } from "@/lib/api";
import c from "./canvas.module.css";
import s from "./start.module.css";

// The whole first page: one website in, then the canvas. Kairos reads the site and fills in the
// company; everything stays editable later.
export function StartUrl() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [company, setCompany] = useState<Company | null>(null);
  const [examples, setExamples] = useState<Workspace[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getCompany().then(setCompany).catch(() => null);
    api.getWorkspaces().then((w) => setExamples(w.list)).catch(() => null);
  }, []);

  const start = async (pick?: Workspace) => {
    const raw = pick ? pick.url : url.trim();
    if (!raw || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (pick) await api.selectWorkspace(pick.id);
      else await api.saveCompany(await api.readSite(raw));
      window.dispatchEvent(new Event("workspace-changed"));
      router.push("/canvas");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  return (
    <div className={c.stage}>
      <div className={c.board}>
        <div className={`${c.glass} ${c.pill} ${c.topLeft}`}>
          <span className={c.badge}>K</span>
          <span className={c.pillText}>
            <span className={c.pillTitle}>Kairos</span>
            <span className={c.pillSub}>Your marketing agency, on one canvas</span>
          </span>
        </div>

        <main className={s.center}>
          <h1 className={s.title}>What should Kairos watch?</h1>
          <p className={s.lede}>Paste your website. Kairos reads it, watches your market, and makes a post and a short video when something moves. You only pay for a yes.</p>
          <form
            className={`${c.glass} ${s.box}`}
            onSubmit={(e) => {
              e.preventDefault();
              void start();
            }}
          >
            <input
              autoFocus
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="yourstartup.com"
              aria-label="Your website"
              autoCapitalize="none"
              spellCheck={false}
              disabled={busy}
            />
            <button type="submit" className={c.lime} disabled={busy || !url.trim()}>
              {busy ? "Reading the site" : "Start watching"}
            </button>
          </form>
          {error && <p className={s.error} role="alert">{error}</p>}

          {examples.length > 0 && (
            <div className={s.examples}>
              <span className={s.or}>or start from</span>
              {examples.map((w) => (
                <button key={w.id} type="button" className={c.dark} disabled={busy} onClick={() => void start(w)}>
                  {w.name} <span className="mono">{w.url.replace(/^https?:\/\/(www\.)?/, "")}</span>
                </button>
              ))}
            </div>
          )}

          {company && (
            <button type="button" className={s.continue} onClick={() => router.push("/canvas")}>
              Continue with {company.name} →
            </button>
          )}
        </main>
      </div>
    </div>
  );
}
