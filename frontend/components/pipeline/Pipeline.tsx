"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AGENTS, PART_MAX, REJECT_REASONS, THRESHOLD, api, type ActivityEvent, type AgentName, type Mode, type Proposal, type ScoreParts, type Trend } from "@/lib/api";
import { STAGES, stageOf, stageWord, type Stage } from "@/lib/stages";
import { notifyWallet } from "../Shell";
import { ProposalView } from "../proposal/ProposalView";
import { DropZone, Learned } from "../drop/Drop";
import { AgentMascot } from "../mascot/AgentMascot";
import { WatchChips } from "../watch/WatchChips";
import s from "./pipeline.module.css";

const BUSY_MS = 4000; // an agent counts as working this long after its last event

const KIND: Record<Trend["kind"], string> = { competitor: "competitor", community: "community", topic: "topic" };
const PART_LABEL: Record<keyof ScoreParts, string> = { sources: "Sources", recency: "Recency", movement: "Movement", fit: "Fit" };

function host(url?: string) {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
const hhmm = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
function age(iso: string, now: number) {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (m < 1) return "now";
  if (m < 60) return `${m} min`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h} h` : `${Math.round(h / 24)} d`;
}

// The bar grows toward the Kairos line (drawn once on the list, at the proposing score); the part
// past it is the accent.
function ScoreBar({ score }: { score: number }) {
  const under = Math.min(score, THRESHOLD.propose);
  const over = Math.max(0, score - THRESHOLD.propose);
  return (
    <div className={s.score}>
      <span className={s.num}>{score}</span>
      <span className={s.track} aria-label={`Score ${score} of 100; Kairos proposes at ${THRESHOLD.propose}`}>
        <span className={s.under} style={{ width: `${under}%` }} />
        {over > 0 && <span className={s.over} style={{ left: `${THRESHOLD.propose}%`, width: `${over}%` }} />}
      </span>
    </div>
  );
}

function Strip({ lanes, now, waiting, latest }: { lanes: Partial<Record<AgentName, ActivityEvent>>; now: number; waiting: number; latest: ActivityEvent | null }) {
  return (
    <section className={s.strip} aria-label="What the agents are doing">
      <div className={s.cells}>
        {AGENTS.map((a) => {
          const e = lanes[a];
          const busy = !!e && now - Date.parse(e.at) < BUSY_MS && e.kind !== "idle";
          const waits = a === "Publisher" && waiting > 0;
          const isNow = busy && latest?.agent === a;
          const word = busy ? "Working" : waits ? "Waiting for your yes" : e ? `Idle · last ${hhmm(e.at)}` : "Idle";
          return (
            <div key={a} className={s.cell}>
              <div className={s.cellHead}>
                <AgentMascot agent={a} working={busy} size={24} />
                <span className={s.agent}>{a}</span>
                {isNow && <span className="dot is-now" title="Working now" />}
              </div>
              <span className={s.state}>{word}</span>
              <span className={s.action}>{e ? e.action : "—"}</span>
            </div>
          );
        })}
      </div>
      {latest && (
        <p className={s.now} key={latest.id}>
          <span className={s.nowTag}>NOW</span>
          <span className={s.nowText}>
            <b>{latest.agent}:</b> {latest.note}
          </span>
          {latest.sourceUrl && (
            <a href={latest.sourceUrl} target="_blank" rel="noreferrer" className={s.nowLink}>{host(latest.sourceUrl)} ↗</a>
          )}
        </p>
      )}
    </section>
  );
}

function Detail({ t }: { t: Trend }) {
  return (
    <div className={s.detail}>
      {t.why && <p>{t.why}</p>}
      {t.reason && <p className={s.reason}>Why not: {t.reason}</p>}
      {t.parts && (
        <div className={s.parts} aria-label="How the score is made">
          {(Object.keys(PART_MAX) as (keyof ScoreParts)[]).map((k) => (
            <div key={k} className={s.part}>
              <span className={s.partLabel}>{PART_LABEL[k]}</span>
              <span className={s.partTrack}><span style={{ width: `${(t.parts![k] / PART_MAX[k]) * 100}%` }} /></span>
              <span className={s.partNum}>{t.parts![k]} / {PART_MAX[k]}</span>
            </div>
          ))}
        </div>
      )}
      <a className={s.graphLink} href={`/graph?t=${encodeURIComponent(t.id)}`}>See how it decided →</a>
      <ul className={s.sources}>
        {t.sources.map((src) => (
          <li key={src.url}>
            <a href={src.url} target="_blank" rel="noreferrer">{src.title}</a>
            <span className={s.meta}> · {src.site}{src.date ? ` · ${src.date}` : " · no date"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Row({ t, p, now, open, selected, onOpen, onToggle, onChanged }: {
  t: Trend; p?: Proposal; now: number; open: boolean; selected: boolean;
  onOpen: () => void; onToggle: () => void; onChanged: (p: Proposal) => void;
}) {
  const st = stageOf(t, p);
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const sites = new Set(t.sources.map((x) => x.site)).size;
  const meta = [KIND[t.kind], `${sites} source${sites === 1 ? "" : "s"}`];
  if (st === "waiting" && p) meta.push(`${p.priceCredits} credit${p.priceCredits === 1 ? "" : "s"}`);
  if (st === "declined") {
    if (t.status === "refused" && t.reason) meta.push(t.reason.toLowerCase());
    if (p?.rejectReason) meta.push(p.rejectReason.toLowerCase());
    meta.push("0 credits");
  }

  const accept = async () => {
    if (!p) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await api.accept(p.id);
      onChanged(r.proposal);
      notifyWallet();
    } catch {
      onOpen(); // the panel shows the top-up in place when credits are short
    } finally {
      setBusy(false);
    }
  };
  const reject = async (reason: string) => {
    if (!p) return;
    setBusy(true);
    try {
      onChanged(await api.reject(p.id, reason));
      notifyWallet();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not reject.");
    } finally {
      setBusy(false);
      setRejecting(false);
    }
  };

  return (
    <li className={`${s.row} ${selected ? s.selected : ""} ${st === "declined" ? s.dim : ""}`}>
      <button className={s.main} onClick={p ? onOpen : onToggle} aria-expanded={p ? undefined : open}>
        <span className={s.titleCell}>
          <span className={s.title}>{t.title}</span>
          <span className={s.meta}>{meta.join(" · ")}</span>
        </span>
        <ScoreBar score={t.score} />
        <span className={s.stage}>
          <span className={`dot ${st === "waiting" ? "is-now" : st === "posted" ? "is-done" : st === "declined" ? "is-declined" : "is-working"}`} />
          {stageWord(t, p)}
        </span>
        <span className={s.age}>{age(p?.createdAt ?? t.updatedAt, now)}</span>
      </button>
      {st === "waiting" && p && (
        <div className={s.actions}>
          {rejecting ? (
            <>
              <span className={s.meta}>Why not?</span>
              {REJECT_REASONS.map((r) => (
                <button key={r} className="btn btn-small" disabled={busy} onClick={() => reject(r)}>{r}</button>
              ))}
              <button className="btn btn-small btn-quiet" onClick={() => setRejecting(false)}>Cancel</button>
            </>
          ) : (
            <>
              <button className="btn btn-small btn-primary" disabled={busy} onClick={accept}>Accept · {p.priceCredits} credit{p.priceCredits === 1 ? "" : "s"}</button>
              <button className="btn btn-small" disabled={busy} onClick={() => setRejecting(true)}>Reject</button>
              <button className="btn btn-small btn-quiet" onClick={onOpen}>Open →</button>
              <a className={s.graphLink} href={`/graph?t=${encodeURIComponent(t.id)}`}>See how it decided</a>
            </>
          )}
          {err && <span className="error">{err}</span>}
        </div>
      )}
      {open && !p && <Detail t={t} />}
    </li>
  );
}

// "This week, focus on pricing news": the watchers read matching sources first.
function Focus() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [draft, setDraft] = useState("");
  useEffect(() => {
    api.getMode().then((m) => { setMode(m); setDraft(m.focus ?? ""); }).catch(() => setMode(null));
  }, []);
  if (!mode) return null;
  const save = (focus: string) => {
    const m = { ...mode, focus: focus.trim() };
    setMode(m);
    setDraft(m.focus ?? "");
    api.setMode(m).then(() => window.dispatchEvent(new Event("wallet-changed")));
  };
  return (
    <form className={s.focus} onSubmit={(e) => { e.preventDefault(); save(draft); }}>
      <span className={s.focusLabel}>This week, focus on</span>
      <input className={s.focusInput} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="e.g. pricing news" aria-label="This week, focus on" />
      {draft !== (mode.focus ?? "") && <button className="btn btn-small" type="submit">Set</button>}
      {mode.focus && draft === mode.focus && <button className="btn btn-small btn-quiet" type="button" onClick={() => save("")}>Clear</button>}
    </form>
  );
}

const SEEN_KEY = "kairos-last-seen";

// On opening: what changed since the last visit, counted from the records' own timestamps.
function Brief({ rows }: { rows: { t: Trend; p?: Proposal; st: Stage }[] }) {
  const [since, setSince] = useState<number | null>(null);
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const last = Number(localStorage.getItem(SEEN_KEY) ?? 0);
    if (last) setSince(last);
    const mark = () => localStorage.setItem(SEEN_KEY, String(Date.now()));
    window.addEventListener("beforeunload", mark);
    return () => { mark(); window.removeEventListener("beforeunload", mark); };
  }, []);
  if (!since || !open) return null;
  const fresh = rows.filter((r) => Date.parse(r.p?.createdAt ?? r.t.updatedAt) > since);
  if (fresh.length === 0) return null;
  const n = (st: Stage) => fresh.filter((r) => r.st === st).length;
  const parts = [
    `${fresh.length} trend${fresh.length === 1 ? "" : "s"} moved`,
    n("waiting") && `${n("waiting")} waiting for you`,
    n("posted") && `${n("posted")} posted`,
    n("declined") && `${n("declined")} declined by Kairos`,
  ].filter(Boolean);
  return (
    <div className={s.brief} role="status">
      <span className={s.briefTag}>While you were away</span>
      <span>Since {new Date(since).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}: {parts.join(" · ")}.</span>
      <button className="btn btn-small btn-quiet" onClick={() => setOpen(false)}>Dismiss</button>
    </div>
  );
}

export function Pipeline() {
  const router = useRouter();
  const path = usePathname();
  const q = useSearchParams();
  const openId = q.get("p");
  const find = (q.get("q") ?? "").toLowerCase();
  const [lanes, setLanes] = useState<Partial<Record<AgentName, ActivityEvent>>>({});
  const [latest, setLatest] = useState<ActivityEvent | null>(null);
  const [trends, setTrends] = useState<Trend[]>([]);
  const [props, setProps] = useState<Record<string, Proposal>>({});
  const [tab, setTab] = useState<Stage | "all">("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const [dropOpen, setDropOpen] = useState(false);

  useEffect(() => {
    let stop = () => {};
    try {
      stop = api.live((m) => {
        if (m.type === "activity") {
          setLanes((l) => ({ ...l, [m.event.agent]: m.event }));
          setLatest(m.event);
        } else if (m.type === "trend") {
          setTrends((ts) => [m.trend, ...ts.filter((t) => t.id !== m.trend.id)]);
        } else {
          setProps((ps) => ({ ...ps, [m.proposal.id]: m.proposal }));
          notifyWallet();
        }
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "The live feed did not start.");
    }
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      stop();
      clearInterval(t);
    };
  }, []);

  // A decision made in the panel comes back here through the wallet event.
  useEffect(() => {
    const refresh = () =>
      Promise.all(Object.keys(props).map((id) => api.getProposal(id).catch(() => null))).then((ps) =>
        setProps((cur) => {
          const next = { ...cur };
          ps.forEach((p) => p && (next[p.id] = p));
          return next;
        }),
      );
    window.addEventListener("wallet-changed", refresh);
    return () => window.removeEventListener("wallet-changed", refresh);
  }, [props]);

  const close = useCallback(() => router.push(path, { scroll: false }), [router, path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && openId && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId, close]);

  const rows = useMemo(() => {
    const order: Record<Stage, number> = { waiting: 0, watching: 1, posted: 2, declined: 3 };
    return trends
      .map((t) => ({ t, p: t.proposalId ? props[t.proposalId] : undefined }))
      .map((r) => ({ ...r, st: stageOf(r.t, r.p) }))
      .sort((a, b) => order[a.st] - order[b.st] || b.t.score - a.t.score);
  }, [trends, props]);
  const count = (st: Stage) => rows.filter((r) => r.st === st).length;
  const staged = tab === "all" ? rows : rows.filter((r) => r.st === tab);
  // The rail's search lands here as ?q=: match the title and the source sites.
  const shown = find ? staged.filter((r) => r.t.title.toLowerCase().includes(find) || r.t.sources.some((x) => x.site.includes(find))) : staged;
  const waiting = count("waiting");

  return (
    <div className={`${s.page} ${openId ? s.withPanel : ""}`}>
      <Brief rows={rows} />
      <Strip lanes={lanes} now={now} waiting={waiting} latest={latest} />
      <WatchChips />
      <Focus />
      {error && <p className="error" role="alert">{error}</p>}
      <div className={s.body}>
        <section className={s.listCol}>
          <div className={s.tabs} role="tablist">
            {STAGES.map((st) => (
              <button key={st.id} role="tab" aria-selected={tab === st.id} className={`${s.tab} ${tab === st.id ? s.tabOn : ""}`} onClick={() => setTab(st.id)}>
                {st.label} <span className={s.tabCount}>{count(st.id)}</span>
              </button>
            ))}
            <button role="tab" aria-selected={tab === "all"} className={`${s.tab} ${tab === "all" ? s.tabOn : ""}`} onClick={() => setTab("all")}>
              All <span className={s.tabCount}>{rows.length}</span>
            </button>
            <button className={`btn btn-small ${s.dropBtn}`} aria-expanded={dropOpen} onClick={() => setDropOpen((o) => !o)}>
              {dropOpen ? "Close the drop" : "Drop something in"}
            </button>
          </div>
          {find && (
            <p className={s.meta}>
              Showing trends matching “{q.get("q")}”. <a href={path}>Show all</a>
            </p>
          )}
          {dropOpen && (
            <div className={s.drop}>
              <DropZone />
              <Learned />
            </div>
          )}
          <div className={s.list}>
            <span className={s.kairosLine} aria-hidden />
            <div className={s.head}>
              <span>Trend</span>
              <span className={s.headScore}>Score<span className={s.lineLabel}>{THRESHOLD.propose} · propose</span></span>
              <span>Stage</span>
              <span className={s.age}>Age</span>
            </div>
            {shown.length === 0 ? (
              <p className={s.empty}>
                {trends.length === 0 ? "The agents are reading your sources. Trends show up here as they find them." : "Nothing in this stage right now."}
              </p>
            ) : (
              <ul className={s.rows}>
                {shown.map(({ t, p }) => (
                  <Row
                    key={t.id}
                    t={t}
                    p={p}
                    now={now}
                    open={expanded === t.id}
                    selected={!!p && p.id === openId}
                    onOpen={() => p && router.push(`${path}?p=${p.id}`, { scroll: false })}
                    onToggle={() => setExpanded((x) => (x === t.id ? null : t.id))}
                    onChanged={(np) => setProps((ps) => ({ ...ps, [np.id]: np }))}
                  />
                ))}
              </ul>
            )}
          </div>
        </section>
        {openId && (
          <aside className={s.panel} aria-label="The record">
            <ProposalView key={openId} id={openId} onClose={close} />
          </aside>
        )}
      </div>
    </div>
  );
}
