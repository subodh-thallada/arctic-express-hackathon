"use client";
// The app shell is adapted from the team's own earlier project many-minions (its left product rail,
// foot utilities and status card, the rounded main surface); see web/README.md, Credits.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, isSample, type Company, type Mode, type Watch, type Workspace } from "@/lib/api";
import { PlanView } from "./plan/PlanView";
import { StartComposer } from "./start/StartComposer";
import s from "./Shell.module.css";

// Screens call this after anything that moves credits, the mode or the inbox, so the rail follows.
export function notifyWallet() {
  window.dispatchEvent(new Event("wallet-changed"));
}

const ic = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const ICON = {
  start: ic("M3 8h10M9 4l4 4-4 4"),
  agents: ic("M3 4h.01M3 8h.01M3 12h.01M6 4h7M6 8h7M6 12h7"),
  graph: ic("M4 4.5a1.5 1.5 0 1 0 0-.01M12 4.5a1.5 1.5 0 1 0 0-.01M8 12a1.5 1.5 0 1 0 0-.01M5.3 5.3l1.9 5.2M10.7 5.3l-1.9 5.2M5.5 4h5"),
  plan: ic("M2.5 4.5h11v8h-11zM2.5 7h11M5 10h2"),
  settings: ic("M3 5h6M11 5h2M3 11h2M7 11h6M9 3.5v3M5 9.5v3"),
  search: ic("M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM14 14l-3.5-3.5"),
  collapse: ic("M2.5 3h11v10h-11zM6 3v10"),
};
const TABS = [
  { href: "/start", label: "Start", icon: ICON.start },
  { href: "/agents", label: "Agents", icon: ICON.agents, count: true },
  { href: "/graph", label: "Knowledge graph", icon: ICON.graph },
];
const AUTO_SAMPLE = "kairos-auto-sample";

const PLACE: Record<string, { label: string; icon: React.ReactNode }> = {
  "/start": { label: "Start", icon: ICON.start },
  "/agents": { label: "Agents", icon: ICON.agents },
  "/graph": { label: "Knowledge graph", icon: ICON.graph },
  "/plan": { label: "Plan and mode", icon: ICON.plan },
};

function Rail({ open, onToggle, onPlan, ready }: { open: boolean; onToggle: () => void; onPlan: () => void; ready: boolean }) {
  const path = usePathname();
  const router = useRouter();
  const [credits, setCredits] = useState<number | null>(null);
  const [waiting, setWaiting] = useState(0);
  const [watches, setWatches] = useState<Watch[]>([]);
  const [mode, setMode] = useState<Mode | null>(null);
  const [ws, setWs] = useState<{ active: string; list: Workspace[] } | null>(null);
  const [q, setQ] = useState("");
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!ready) return;
    const load = () => {
      api.getWallet().then((w) => setCredits(w.credits)).catch(() => setCredits(null));
      api.getWorkspaces().then(setWs).catch(() => setWs(null));
      api.getWatches().then(setWatches).catch(() => setWatches([]));
      api.getMode().then(setMode).catch(() => setMode(null));
      api.getTrends()
        .then((ts) => Promise.all(ts.filter((t) => t.proposalId).map((t) => api.getProposal(t.proposalId!).catch(() => null))))
        .then((ps) => setWaiting(ps.filter((p) => p?.status === "draft").length))
        .catch(() => setWaiting(0));
    };
    load();
    const t = setInterval(load, 4000); // the replay adds packs in the background
    const evs = ["wallet-changed", "workspace-changed", "watches-changed"];
    evs.forEach((e) => window.addEventListener(e, load));
    return () => {
      clearInterval(t);
      evs.forEach((e) => window.removeEventListener(e, load));
    };
  }, [ready]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pickWs = (id: string) =>
    api.selectWorkspace(id).then((w) => {
      setWs(w);
      window.dispatchEvent(new Event("workspace-changed"));
    });
  const flipMode = () => {
    if (!mode) return;
    const m: Mode = { ...mode, mode: mode.mode === "autopilot" ? "approve" : "autopilot" };
    setMode(m);
    api.setMode(m).then(() => notifyWallet());
  };
  const on = watches.filter((w) => w.on).length;

  return (
    <nav className={s.rail} aria-label="Kairos">
      <div className={s.railHead}>
        <Link href="/agents" className={s.word}>{open ? "Kairos" : "K"}</Link>
        <button className={s.iconBtn} onClick={onToggle} aria-label={open ? "Collapse the menu" : "Open the menu"} title={open ? "Collapse" : "Open"}>
          {ICON.collapse}
        </button>
      </div>
      {open && (
        <form className={s.search} role="search" onSubmit={(e) => { e.preventDefault(); router.push(q.trim() ? `/agents?q=${encodeURIComponent(q.trim())}` : "/agents"); }}>
          {ICON.search}
          <input ref={search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search trends" aria-label="Search trends" aria-keyshortcuts="Meta+K Control+K" />
          <span className={s.keys}><kbd>⌘</kbd><kbd>K</kbd></span>
        </form>
      )}
      <ul className={s.items}>
        {TABS.map((it) => {
          const cur = path.startsWith(it.href);
          return (
            <li key={it.href}>
              <Link href={it.href} className={`${s.item} ${cur ? s.on : ""}`} title={open ? undefined : it.label} aria-current={cur ? "page" : undefined}>
                <span className={s.icon}>{it.icon}</span>
                {open && <span className={s.label}>{it.label}</span>}
                {it.count && waiting > 0 && <span className={s.count} title="Waiting for your yes">{waiting}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className={s.railFoot}>
        <button className={s.item} onClick={onPlan} title="Plan and mode">
          <span className={s.icon}>{ICON.plan}</span>
          {open && <span className={s.label}>Plan{credits !== null && <> · <span className="mono">{credits}</span> {credits === 1 ? "credit" : "credits"}</>}</span>}
        </button>
        <Link href="/start?step=3" className={s.item} title="How Kairos posts">
          <span className={s.icon}>{ICON.settings}</span>
          {open && <span className={s.label}>Settings</span>}
        </Link>
        {open && ready && (
          <div className={s.card}>
            <Link href="/start?step=2" className={s.cardRow}>
              <span>Sources</span>
              <span className={s.cardVal}><span className="dot is-done" /> {on} watched</span>
            </Link>
            {mode && (
              <button className={s.cardRow} onClick={flipMode} title="Switch between reviewing each pack and Autopilot">
                <span>Mode</span>
                <span className={s.cardVal}>{mode.mode === "autopilot" ? `Autopilot · ≤ ${mode.dailyBudget}/day` : "Review each one"}</span>
              </button>
            )}
            {ws && ws.list.length > 1 && (
              <label className={s.cardRow}>
                <span>Workspace</span>
                <select value={ws.active} onChange={(e) => pickWs(e.target.value)} aria-label="Workspace">
                  {ws.list.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </label>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

// The one action in the top bar: pause everything (watching, drafts, posts).
function PauseAction() {
  const [mode, setMode] = useState<Mode | null>(null);
  useEffect(() => {
    const load = () => api.getMode().then(setMode).catch(() => setMode(null));
    load();
    window.addEventListener("wallet-changed", load);
    window.addEventListener("workspace-changed", load);
    return () => {
      window.removeEventListener("wallet-changed", load);
      window.removeEventListener("workspace-changed", load);
    };
  }, []);
  if (!mode) return null;
  const flip = () => {
    const m = { ...mode, paused: !mode.paused };
    setMode(m);
    api.setMode(m).then(() => notifyWallet());
  };
  return (
    <button className={`btn btn-small ${mode.paused ? "btn-primary" : "btn-quiet"}`} aria-pressed={!!mode.paused} onClick={flip} title="Pause everything: no watching, no drafts, no posts">
      {mode.paused ? "Paused · resume" : "Pause all"}
    </button>
  );
}

// Plan and mode is not a place of its own: it slides in over whatever is on screen.
function PlanDrawer({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className={s.drawerRoot} role="dialog" aria-modal="true" aria-label="Plan and mode">
      <div className={s.scrim} onClick={onClose} />
      <section className={s.drawer}>
        <button className={`btn btn-small btn-quiet ${s.drawerClose}`} onClick={onClose} aria-label="Close plan and mode">Close <kbd>Esc</kbd></button>
        <PlanView />
      </section>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [company, setCompany] = useState<Company | null | undefined>(undefined);
  const [down, setDown] = useState<string | null>(null);
  const [open, setOpen] = useState(true);
  const [plan, setPlan] = useState(false);
  const [ws, setWs] = useState(0);
  const path = usePathname();
  const router = useRouter();

  const check = useCallback(
    () =>
      api.getCompany().then(
        (c) => { setDown(null); setCompany(c); },
        (e) => { setDown(e instanceof Error ? e.message : "The backend did not answer."); setCompany(undefined); },
      ),
    [],
  );
  useEffect(() => {
    check();
    const onWs = () => { setWs((n) => n + 1); check(); };
    window.addEventListener("workspace-changed", onWs);
    return () => window.removeEventListener("workspace-changed", onWs);
  }, [check]);

  const place = PLACE[path] ?? { label: "Kairos", icon: null };
  const onStart = path.startsWith("/start");
  const [autoSample, setAutoSample] = useState(false);

  // A tab the user clicked never bounces to Start: with no company yet, Agents and the graph open
  // on the neutral sample company, with a banner saying so.
  useEffect(() => {
    if (company === null && isSample && !onStart && path !== "/") {
      localStorage.setItem(AUTO_SAMPLE, "1");
      api.selectWorkspace("fieldnote").then(() => window.dispatchEvent(new Event("workspace-changed")));
    }
    setAutoSample(!!company && localStorage.getItem(AUTO_SAMPLE) === "1");
  }, [company, onStart, path]);

  let body: React.ReactNode;
  if (down)
    body = (
      <div className={s.down} role="alert">
        <h1>The backend is not answering.</h1>
        <p className="error">{down}</p>
        <p className="muted">Start it, or run the frontend without NEXT_PUBLIC_API_BASE to use the built-in sample data.</p>
        <div><button className="btn btn-primary" onClick={() => { setDown(null); check(); }}>Try again</button></div>
      </div>
    );
  else if (company === undefined || (company === null && isSample && !onStart && path !== "/")) body = <div className="state"><span className="spinner" /></div>;
  // A real backend with no company yet: Start is the only thing to do.
  else if (company === null && !onStart && path !== "/") body = <StartComposer onStarted={() => { router.push("/agents"); check(); }} />;
  else
    body = (
      <main key={ws}>
        {autoSample && !onStart && (
          <p className={s.banner}>
            Sample company. <Link href="/start">Paste your website on Start</Link> to use your own.
          </p>
        )}
        {children}
      </main>
    );

  return (
    <div className={`${s.frame} ${open ? "" : s.compact}`}>
      <Rail open={open} onToggle={() => setOpen((o) => !o)} onPlan={() => setPlan(true)} ready={!!company} />
      <div className={s.main}>
        <header className={s.top}>
          <span className={s.where}>
            <span className={s.icon}>{place.icon}</span>
            {place.label}
            {company && <span className={s.company}>· {company.name}</span>}
            {isSample && (
              <button className={s.sample} title="Everything here is sample data. Click to start the sample over." onClick={() => { api.resetSample(); localStorage.removeItem(AUTO_SAMPLE); window.location.href = "/"; }}>
                Sample data · reset
              </button>
            )}
          </span>
          {company && <PauseAction />}
        </header>
        {body}
      </div>
      {plan && <PlanDrawer onClose={() => setPlan(false)} />}
    </div>
  );
}
