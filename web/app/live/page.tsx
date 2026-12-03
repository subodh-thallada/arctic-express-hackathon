"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AGENTS, THRESHOLD, api, isSample, type ActivityEvent, type AgentName, type Company, type Proposal, type Trend } from "@/lib/api";
import s from "./live.module.css";

const ACTIVE_MS = 4000; // a lane counts as busy for this long after its last event

const KIND_LABEL: Record<Trend["kind"], string> = { competitor: "Competitor", community: "Community", topic: "Topic" };
const LANE_HINT: Record<AgentName, string> = {
  Watcher: "Reads your watch list",
  Verifier: "Looks for a second source",
  Writer: "Writes the post per channel",
  Video: "Makes the short clip",
  Publisher: "Waits for your yes",
};

function host(url?: string) {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function Live() {
  const [company, setCompany] = useState<Company | null>(null);
  const [lanes, setLanes] = useState<Partial<Record<AgentName, ActivityEvent>>>({});
  const [log, setLog] = useState<ActivityEvent[]>([]);
  const [trends, setTrends] = useState<Trend[]>([]);
  const [ready, setReady] = useState<Proposal[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [flash, setFlash] = useState<string | null>(null);
  const seen = useRef(new Set<string>());

  useEffect(() => {
    api.getCompany().then(setCompany).catch(() => setCompany(null));
    let stop = () => {};
    try {
      stop = api.live((m) => {
        setStarted(true);
        if (m.type === "activity") {
          setLanes((l) => ({ ...l, [m.event.agent]: m.event }));
          setLog((l) => [m.event, ...l].slice(0, 8));
          if (m.event.kind === "trigger" && m.event.trendId) {
            setFlash(m.event.trendId);
            setTimeout(() => setFlash(null), 2400);
          }
        } else if (m.type === "trend") {
          setTrends((ts) => [m.trend, ...ts.filter((t) => t.id !== m.trend.id)].sort((a, b) => b.score - a.score));
        } else if (m.type === "proposal") {
          if (m.proposal.status !== "draft") setReady((r) => r.filter((p) => p.id !== m.proposal.id));
          else if (!seen.current.has(m.proposal.id)) {
            seen.current.add(m.proposal.id);
            setReady((r) => [m.proposal, ...r]);
          }
        }
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "The live feed could not start.");
    }
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      stop();
      clearInterval(tick);
    };
  }, []);

  const counts = useMemo(
    () => ({
      proposed: trends.filter((t) => t.status === "proposed").length,
      refused: trends.filter((t) => t.status === "refused").length,
    }),
    [trends],
  );

  const restart = () => {
    api.resetSample();
    window.location.reload();
  };

  return (
    <div className={`page ${s.wrap}`}>
      <header className={s.head}>
        <div>
          <p className="eyebrow">
            {company ? `Watching for ${company.name}` : "Watching your market"}
            {isSample && <span className="badge badge-accent" style={{ marginLeft: 10 }}>Replay · sample</span>}
          </p>
          <h1 className={s.title}>Your agents, live</h1>
        </div>
        <div className={s.headRight}>
          <span className="chip"><span className={`dot ${started ? "is-live" : ""}`} /> {started ? "Live" : "Connecting"}</span>
          {trends.length > 0 && (
            <span className="chip mono">{counts.proposed} proposed · {counts.refused} not proposed</span>
          )}
          {isSample && <button className="btn btn-quiet btn-small" onClick={restart}>Replay from start</button>}
        </div>
      </header>

      {error && <p className="error">{error} <button className="btn btn-small btn-quiet" onClick={() => window.location.reload()}>Try again</button></p>}

      <div className={s.grid}>
        <section className={s.lanes} aria-label="Agents">
          {AGENTS.map((a) => {
            const e = lanes[a];
            const busy = !!e && e.kind !== "idle" && now - new Date(e.at).getTime() < ACTIVE_MS;
            const making = !!e && (e.kind === "make" || e.kind === "trigger" || e.kind === "ready");
            return (
              <article key={a} className={`glass ${s.lane} ${busy ? s.busy : ""} ${making && busy ? s.making : ""}`}>
                <div className={s.laneTop}>
                  <span className={`dot ${busy ? "is-live" : ""}`} />
                  <h3>{a}</h3>
                  <span className={`faint ${s.laneHint}`}>{LANE_HINT[a]}</span>
                </div>
                {e ? (
                  <div key={e.id} className={`fade-up ${s.laneBody}`}>
                    <p className={s.action}>{e.action}</p>
                    <p className={`muted ${s.note}`}>{e.note}</p>
                    {e.sourceUrl && (
                      <a className={`mono ${s.src}`} href={e.sourceUrl} target="_blank" rel="noopener noreferrer">
                        ↗ {host(e.sourceUrl)}
                      </a>
                    )}
                  </div>
                ) : (
                  <p className={`faint ${s.note}`}>Waiting</p>
                )}
              </article>
            );
          })}
          {log.length > 0 && (
            <ol className={s.log} aria-label="Recent activity">
              {log.map((e) => (
                <li key={e.id} className="fade-up">
                  <span className="mono faint">{new Date(e.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
                  <span className={s.logAgent}>{e.agent}</span>
                  <span className="muted">{e.action}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className={s.trends} aria-label="Trends under watch">
          <div className={s.trendsHead}>
            <h2>Trends under watch</h2>
            <p className="faint">Proposed at {THRESHOLD.propose} and up. Below {THRESHOLD.refuse}, or a hard stop, it is not proposed.</p>
          </div>

          {ready.length > 0 && (
            <div className={s.readyStack}>
              {ready.slice(0, 1).map((p) => (
                <Link key={p.id} href={`/proposal/${p.id}`} className={`glass ${s.ready}`}>
                  <span className="eyebrow" style={{ color: "var(--accent)" }}>Ready for you</span>
                  <h3>{p.title}</h3>
                  <p className="muted">Posts for {Object.keys(p.drafts).length} channels{Object.values(p.drafts).some((d) => d?.video) ? " and a short clip" : ""}. {p.priceCredits} credit{p.priceCredits === 1 ? "" : "s"} if you accept, free to reject.</p>
                  <span className="btn btn-primary">Review it →</span>
                </Link>
              ))}
              {ready.slice(1).map((p) => (
                <Link key={p.id} href={`/proposal/${p.id}`} className={`glass ${s.readySmall}`}>
                  <span className="eyebrow">Also ready</span>
                  <span className={s.readySmallTitle}>{p.title}</span>
                  <span className={s.status}>Review →</span>
                </Link>
              ))}
            </div>
          )}

          {!started && trends.length === 0 && (
            <div className="state glass"><span className="spinner" /> Starting the watchers…</div>
          )}
          {started && trends.length === 0 && (
            <div className="state glass">Nothing has moved yet. The watchers check every source on your list.</div>
          )}

          <ul className={s.list}>
            {trends.map((t) => {
              const high = t.score >= THRESHOLD.propose;
              return (
                <li
                  key={t.id}
                  className={`glass ${s.row} ${t.status === "proposed" ? s.proposed : ""} ${t.status === "refused" ? s.refused : ""} ${flash === t.id ? s.flash : ""}`}
                >
                  <div className={s.rowTop}>
                    <span className="badge">{KIND_LABEL[t.kind]}</span>
                    <h3 className={s.rowTitle}>{t.title}</h3>
                  </div>
                  <div className="score">
                    <div className="score-track">
                      <div className={`score-fill ${high ? "is-high" : ""}`} style={{ width: `${t.score}%` }} />
                      <span className="score-mark" style={{ left: `${THRESHOLD.refuse}%` }} />
                      <span className="score-mark" style={{ left: `${THRESHOLD.propose}%` }} />
                    </div>
                    <span className="score-num">{t.score}</span>
                  </div>
                  <div className={s.rowFoot}>
                    <span className="faint mono">{t.sources.length} source{t.sources.length === 1 ? "" : "s"}</span>
                    {t.status === "proposed" && (
                      <Link href={t.proposalId ? `/proposal/${t.proposalId}` : "/proposal/latest"} className={s.status}>Proposed · open →</Link>
                    )}
                    {t.status === "refused" && (
                      <span className={s.statusMuted}>Not confident enough: not proposed{t.reason ? ` · ${t.reason}` : ""}</span>
                    )}
                    {t.status === "watching" && <span className={s.statusMuted}>Watching</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <p className={`faint ${s.footnote}`}>
        Trends are signals only. Everything the agents make is new: no one else&apos;s footage, music or words, and no real faces or voices.
        {isSample && " Sample mode replays a script built from real pages we checked on 3 Dec 2026; the startup is invented."}
      </p>
    </div>
  );
}
