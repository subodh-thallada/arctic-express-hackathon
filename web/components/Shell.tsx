"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, isSample, type Company, type Mode, type Workspace } from "@/lib/api";
import { CompanySetup } from "./company/CompanySetup";
import { PlanView } from "./plan/PlanView";
import s from "./Shell.module.css";

// Screens call this after anything that moves credits, the mode or the inbox, so the rail follows.
export function notifyWallet() {
  window.dispatchEvent(new Event("wallet-changed"));
}

const PLACE: Record<string, string> = { "/start": "Start", "/": "Agents", "/intelligence": "Knowledge graph", "/plan": "Plan and mode" };

type Item = { href: string; label: string; icon: React.ReactNode; count?: "inbox" };
const ic = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const ITEMS: Item[] = [
  { href: "/start", label: "Start", icon: ic("M3 8h10M9 4l4 4-4 4") },
  { href: "/", label: "Agents", icon: ic("M2.5 3.5h11M2.5 8h11M2.5 12.5h11"), count: "inbox" },
  { href: "/intelligence", label: "Knowledge graph", icon: ic("M4 4.5a1.5 1.5 0 1 0 0-.01M12 4.5a1.5 1.5 0 1 0 0-.01M8 12a1.5 1.5 0 1 0 0-.01M5.3 5.3l1.9 5.2M10.7 5.3l-1.9 5.2M5.5 4h5") },
];

function Rail({ open, onToggle, onPlan }: { open: boolean; onToggle: () => void; onPlan: () => void }) {
  const path = usePathname();
  const [credits, setCredits] = useState<number | null>(null);
  const [waiting, setWaiting] = useState(0);
  const [ws, setWs] = useState<{ active: string; list: Workspace[] } | null>(null);

  useEffect(() => {
    const load = () => {
      api.getWallet().then((w) => setCredits(w.credits)).catch(() => setCredits(null));
      api.getWorkspaces().then(setWs).catch(() => setWs(null));
      api.getTrends()
        .then((ts) => Promise.all(ts.filter((t) => t.proposalId).map((t) => api.getProposal(t.proposalId!).catch(() => null))))
        .then((ps) => setWaiting(ps.filter((p) => p?.status === "draft").length))
        .catch(() => setWaiting(0));
    };
    load();
    const t = setInterval(load, 4000); // the replay adds packs in the background
    window.addEventListener("wallet-changed", load);
    window.addEventListener("workspace-changed", load);
    return () => {
      clearInterval(t);
      window.removeEventListener("wallet-changed", load);
      window.removeEventListener("workspace-changed", load);
    };
  }, []);

  const pickWs = (id: string) =>
    api.selectWorkspace(id).then((w) => {
      setWs(w);
      window.dispatchEvent(new Event("workspace-changed"));
    });

  return (
    <nav className={`${s.rail} ${open ? s.open : ""}`} aria-label="Kairos">
      <div className={s.railHead}>
        <Link href="/" className={s.word}>{open ? "Kairos" : "K"}</Link>
        <button className={s.collapse} onClick={onToggle} aria-label={open ? "Collapse the menu" : "Open the menu"} title={open ? "Collapse" : "Open"}>
          {ic(open ? "M10 4l-4 4 4 4" : "M6 4l4 4-4 4")}
        </button>
      </div>
      <ul className={s.items}>
        {ITEMS.map((it) => {
          const on = it.href === "/" ? path === "/" : path.startsWith(it.href);
          return (
            <li key={it.href}>
              <Link href={it.href} className={`${s.item} ${on ? s.on : ""}`} title={open ? undefined : it.label} aria-current={on ? "page" : undefined}>
                <span className={s.icon}>{it.icon}</span>
                {open && <span className={s.label}>{it.label}</span>}
                {it.count === "inbox" && waiting > 0 && <span className={s.count}>{waiting}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className={s.railFoot}>
        {ws && ws.list.length > 1 && open && (
        <label className={s.ws}>
          <span className="faint">Workspace</span>
          <select value={ws.active} onChange={(e) => pickWs(e.target.value)} aria-label="Workspace">
            {ws.list.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </label>
      )}
        <button className={`${s.item} ${s.creditBtn}`} onClick={onPlan} title="Plan and mode">
          <span className={`${s.icon} mono`}>{credits ?? "–"}</span>
          {open && <span className={s.label}>{credits === 1 ? "credit" : "credits"} · plan and mode</span>}
        </button>
      </div>
    </nav>
  );
}

// Pause and Autopilot stay one click away on every view.
function Controls() {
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
  const save = (m: Mode) => {
    setMode(m);
    api.setMode(m).then(() => notifyWallet()).catch(() => api.getMode().then(setMode));
  };
  return (
    <div className={s.controls}>
      {isSample && (
        <button className={s.sample} title="Everything here is sample data. Click to start the sample over." onClick={() => { api.resetSample(); window.location.href = "/"; }}>
          Sample data · reset
        </button>
      )}
      <button className={`btn btn-small ${mode.paused ? "btn-primary" : "btn-quiet"}`} aria-pressed={!!mode.paused} onClick={() => save({ ...mode, paused: !mode.paused })} title="Pause everything: no watching, no drafts, no posts">
        {mode.paused ? "Paused · resume" : "Pause all"}
      </button>
      <div className={s.seg} role="radiogroup" aria-label="How Kairos posts">
        <button role="radio" aria-checked={mode.mode === "approve"} className={mode.mode === "approve" ? s.segOn : ""} onClick={() => save({ ...mode, mode: "approve" })}>Review</button>
        <button role="radio" aria-checked={mode.mode === "autopilot"} className={mode.mode === "autopilot" ? s.segOn : ""} onClick={() => save({ ...mode, mode: "autopilot" })} title={`Posts without asking at the proposing score, at most ${mode.dailyBudget} credits a day`}>Autopilot</button>
      </div>
    </div>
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
        <button className={`btn btn-small btn-quiet ${s.drawerClose}`} onClick={onClose} aria-label="Close plan and mode">Close ×</button>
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
  const router = useRouter();
  const [ws, setWs] = useState(0);
  const path = usePathname();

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

  if (down)
    return (
      <div className="page">
        <div className={s.down} role="alert">
          <span className={s.word}>Kairos</span>
          <h1>The backend is not answering.</h1>
          <p className="error">{down}</p>
          <p className="muted">Start it, or run the frontend without NEXT_PUBLIC_API_BASE to use the built-in sample data.</p>
          <div><button className="btn btn-primary" onClick={() => { setDown(null); check(); }}>Try again</button></div>
        </div>
      </div>
    );
  if (company === undefined) return <div className="state"><span className="spinner" /></div>;
  // First run: the setup wizard is the whole screen until a company is saved.
  if (company === null)
    return (
      <>
        <header className={s.firstRun}><span className={s.word}>Kairos</span></header>
        <CompanySetup firstRun onDone={() => { router.push("/"); check(); }} />
      </>
    );
  return (
    <div className={`${s.frame} ${open ? "" : s.compact}`}>
      <Rail open={open} onToggle={() => setOpen((o) => !o)} onPlan={() => setPlan(true)} />
      <div className={s.main}>
        <header className={s.top}>
          <span className={s.where}>{PLACE[path] ?? "Kairos"} <span className={s.company}>· {company.name}</span></span>
          <Controls />
        </header>
        <main key={ws}>{children}</main>
      </div>
      {plan && <PlanDrawer onClose={() => setPlan(false)} />}
    </div>
  );
}
