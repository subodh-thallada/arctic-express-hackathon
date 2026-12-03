"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, isSample, type Company, type Mode, type Workspace } from "@/lib/api";
import { CompanySetup } from "./company/CompanySetup";
import s from "./Shell.module.css";

// Screens call this after anything that moves credits, the mode or the inbox, so the rail follows.
export function notifyWallet() {
  window.dispatchEvent(new Event("wallet-changed"));
}

const PLACE: Record<string, string> = { "/": "Pipeline", "/company": "Company", "/plan": "Plan" };

type Item = { href: string; label: string; icon: React.ReactNode; count?: "inbox" };
const ic = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const ITEMS: Item[] = [
  { href: "/", label: "Pipeline", icon: ic("M2.5 3.5h11M2.5 8h11M2.5 12.5h11"), count: "inbox" },
  { href: "/company", label: "Company", icon: ic("M3 13.5v-9l5-2 5 2v9M6 13.5v-3h4v3M6 6.5h.01M10 6.5h.01") },
  { href: "/plan", label: "Plan", icon: ic("M2.5 4.5h11v8h-11zM2.5 7h11M5 10h2") },
];

function Rail({ open, onToggle }: { open: boolean; onToggle: () => void }) {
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
        <Link href="/plan" className={s.item} title="Credits">
          <span className={`${s.icon} mono`}>{credits ?? "–"}</span>
          {open && <span className={s.label}>{credits === 1 ? "credit" : "credits"}</span>}
        </Link>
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

export function Shell({ children }: { children: React.ReactNode }) {
  const [company, setCompany] = useState<Company | null | undefined>(undefined);
  const [open, setOpen] = useState(true);
  const [ws, setWs] = useState(0);
  const path = usePathname();

  const check = useCallback(() => api.getCompany().then(setCompany).catch(() => setCompany(null)), []);
  useEffect(() => {
    check();
    const onWs = () => { setWs((n) => n + 1); check(); };
    window.addEventListener("workspace-changed", onWs);
    return () => window.removeEventListener("workspace-changed", onWs);
  }, [check]);

  if (company === undefined) return <div className="state"><span className="spinner" /></div>;
  // First run: the setup wizard is the whole screen until a company is saved.
  if (company === null)
    return (
      <>
        <header className={s.firstRun}><span className={s.word}>Kairos</span></header>
        <CompanySetup firstRun onDone={check} />
      </>
    );
  return (
    <div className={`${s.frame} ${open ? "" : s.compact}`}>
      <Rail open={open} onToggle={() => setOpen((o) => !o)} />
      <div className={s.main}>
        <header className={s.top}>
          <span className={s.where}>{PLACE[path] ?? "Kairos"} <span className={s.company}>· {company.name}</span></span>
          <Controls />
        </header>
        <main key={ws}>{children}</main>
      </div>
    </div>
  );
}
