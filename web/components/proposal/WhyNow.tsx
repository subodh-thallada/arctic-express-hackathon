"use client";
import { useState } from "react";
import { THRESHOLD, type Proposal, type Source } from "@/lib/api";
import s from "./proposal.module.css";

// Plain YYYY-MM-DD is a calendar day; reading it as UTC keeps it from shifting a day west of Greenwich.
function formatDate(d: string | null): string {
  if (!d) return "no date in page";
  const day = /^\d{4}-\d{2}-\d{2}$/.test(d);
  const t = Date.parse(day ? `${d}T00:00:00Z` : d);
  if (Number.isNaN(t)) return d;
  return new Date(t).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: day ? "UTC" : undefined,
  });
}

// Two inline links keep the line to one row at 520px; the rest wait behind +N.
const INLINE = 2;

function ScoreBar({ score }: { score: number }) {
  const v = Math.max(0, Math.min(100, score));
  const line = THRESHOLD.propose;
  const crosses = v > line;
  return (
    <div className={s.scoreBlock}>
      <div className={s.scoreLine}>
        <span className={s.label}>Score</span>
        <span className={s.scoreNum}>
          {score} <span className={s.faint}>/ 100</span>
        </span>
        <div className={`score-track ${s.track}`} role="img" aria-label={`Score ${score} of 100. Kairos proposes from ${line}.`}>
          <span className={s.fillBase} style={{ width: `${crosses ? line : v}%` }} data-high={v >= line || undefined} />
          {crosses && <span className={s.fillOver} style={{ left: `${line}%`, width: `${v - line}%` }} />}
          <span className={`score-mark ${s.kairosLine}`} style={{ left: `calc(${line}% - 1px)` }} title={`Kairos line: proposes from ${line}`} />
        </div>
      </div>
      <div className={s.tickRow} aria-hidden>
        <span style={{ left: `${line}%` }}>{line}</span>
      </div>
    </div>
  );
}

function Sources({ sources }: { sources: Source[] }) {
  const [open, setOpen] = useState(false);
  if (sources.length === 0) {
    return <p className={s.meta}><span className={s.label}>Sources 0</span> · none came with this pack</p>;
  }
  const rest = sources.length - INLINE;
  return (
    <div>
      <p className={s.meta}>
        <span className={s.label}>Sources {sources.length}</span>
        {!open && sources.slice(0, INLINE).map((src, i) => (
          <span key={`${src.url}-${i}`}>
            {" · "}
            <a className={s.srcLink} href={src.url} target="_blank" rel="noopener" title={src.title}>{src.site}</a>
          </span>
        ))}
        {" · "}
        <button className={s.linkBtn} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? "show less" : rest > 0 ? `+${rest}` : "titles and dates"}
        </button>
      </p>
      {open && (
        <ul className={`${s.sources} fade-up`}>
          {sources.map((src, i) => (
            <li key={`${src.url}-${i}`}>
              <a className={s.source} href={src.url} target="_blank" rel="noopener">
                <span className={s.sourceSite}>{src.site}</span>
                <span className={s.sourceDate}>{formatDate(src.date)}</span>
                <span className={s.sourceTitle}>{src.title}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function WhyNow({ proposal, trendTitle }: { proposal: Proposal; trendTitle: string }) {
  return (
    <section className={s.why} aria-label="Why now">
      <h2 className={s.title}>{trendTitle}</h2>
      {proposal.why && <p className={s.whyLine}><span className={s.ink}>Why now:</span> {proposal.why}</p>}
      <ScoreBar score={proposal.score} />
      <Sources sources={proposal.sources} />
      <p className={s.meta}><a href={`/intelligence?t=${encodeURIComponent(proposal.trendId)}`}>See how it decided →</a></p>
      {proposal.learnedFrom && (
        <p className={s.meta}><span className={s.label}>Learned from</span> {proposal.learnedFrom}</p>
      )}
    </section>
  );
}
