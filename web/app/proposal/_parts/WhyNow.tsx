"use client";
import { isSample, THRESHOLD, type Proposal, type Source } from "@/lib/api";
import s from "../[id]/proposal.module.css";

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

function SourceRow({ src }: { src: Source }) {
  return (
    <li>
      <a className={s.source} href={src.url} target="_blank" rel="noopener">
        <span className={s.sourceSite}>{src.site}</span>
        <span className={s.sourceDate}>{formatDate(src.date)}</span>
        <span className={s.sourceTitle}>{src.title}</span>
      </a>
    </li>
  );
}

export function WhyNow({ proposal, trendTitle }: { proposal: Proposal; trendTitle: string }) {
  const score = Math.max(0, Math.min(100, proposal.score));
  return (
    <section className={`glass ${s.panel} fade-up`} aria-labelledby="why-now">
      <div className={s.rowBetween}>
        <p className="eyebrow" id="why-now">Why now</p>
        {isSample && <span className="badge badge-accent">Sample</span>}
      </div>
      <h2 className={s.title}>{trendTitle}</h2>
      {proposal.why && <p className={s.why}>{proposal.why}</p>}

      <p className={s.scoreRow}>
        <span className={s.scoreBig}>{proposal.score}</span>
        <span className="mono faint">/ 100</span>
      </p>
      <div className="score" aria-hidden>
        <div className="score-track">
          <div className={`score-fill${proposal.score >= THRESHOLD.propose ? " is-high" : ""}`} style={{ width: `${score}%` }} />
          <span className="score-mark" style={{ left: `calc(${THRESHOLD.refuse}% - 1px)` }} />
          <span className="score-mark" style={{ left: `calc(${THRESHOLD.propose}% - 1px)` }} />
        </div>
      </div>
      <div className={s.ticks} aria-hidden>
        <span style={{ left: `${THRESHOLD.refuse}%` }}>{THRESHOLD.refuse}</span>
        <span style={{ left: `${THRESHOLD.propose}%` }}>{THRESHOLD.propose}</span>
      </div>
      <p className={`muted ${s.small}`}>Score from independent sources, how recent they are, and how fast it is moving.</p>

      <div>
        <p className="eyebrow">Sources · {proposal.sources.length}</p>
        {proposal.sources.length === 0 ? (
          <p className={`faint ${s.small}`} style={{ marginTop: 10 }}>No sources came with this proposal.</p>
        ) : (
          <ul className={s.sources} style={{ marginTop: 10 }}>
            {proposal.sources.map((src, i) => <SourceRow key={`${src.url}-${i}`} src={src} />)}
          </ul>
        )}
      </div>
    </section>
  );
}
