"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, isSample, type Company } from "@/lib/api";
import { CompanyCard, CompanyCardSkeleton, MAX_COMPETITORS } from "./CompanyCard";
import s from "./start.module.css";

const STEPS = ["Reading your site", "Finding competitors", "Writing your profile"];
// The backend reports no progress, so the steps advance on a clock and the last one holds
// until the answer arrives: they say what is happening, never how far along it is.
const STEP_MS = 480;

type Phase = "hero" | "reading" | "error" | "card";

function toUrl(raw: string): string | null {
  const t = raw.trim();
  if (!t) return null;
  const withScheme = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  try {
    const u = new URL(withScheme);
    return u.hostname.includes(".") ? u.href.replace(/\/$/, "") : null;
  } catch {
    return null;
  }
}

export function StartScreen({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("hero");
  const [raw, setRaw] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [saved, setSaved] = useState<Company | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const run = useRef(0);

  useEffect(() => {
    api.getCompany().then(setSaved).catch(() => setSaved(null));
  }, []);

  useEffect(() => {
    if (phase !== "reading") return;
    setStep(0);
    const t = setInterval(() => setStep((n) => Math.min(n + 1, STEPS.length - 1)), STEP_MS);
    return () => clearInterval(t);
  }, [phase]);

  const read = (url: string) => {
    const id = ++run.current;
    setError(null);
    setPhase("reading");
    api
      .readSite(url)
      .then((c) => {
        if (id !== run.current) return;
        setCompany(c);
        setPhase("card");
      })
      .catch((e: unknown) => {
        if (id !== run.current) return;
        setError(e instanceof Error ? e.message : String(e));
        setPhase("error");
      });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = toUrl(raw);
    if (!url) return setInvalid(true);
    setInvalid(false);
    read(url);
  };

  const startOver = () => {
    run.current++;
    setCompany(null);
    setSaveError(null);
    setPhase("hero");
  };

  const confirm = () => {
    if (!company) return;
    const clean: Company = {
      ...company,
      name: company.name.trim(),
      sells: company.sells.trim(),
      audience: company.audience.trim(),
      tone: company.tone.trim(),
      team: company.team.trim(),
    };
    setSaving(true);
    setSaveError(null);
    api
      .saveCompany(clean)
      .then(() => (onDone ? onDone() : router.push("/")))
      .catch((e: unknown) => {
        setSaveError(e instanceof Error ? e.message : String(e));
        setSaving(false);
      });
  };

  const busy = phase === "reading";
  const n = company?.competitors.length ?? 0;
  const nameMissing = company ? !company.name.trim() : false;
  const blocked = n < 1 || n > MAX_COMPETITORS || nameMissing;

  if (phase === "card" && company) {
    return (
      <div className="page">
        <div className={s.column}>
          <header className={`${s.cardIntro} fade-up`}>
            <h2>Is this you?</h2>
            <p className="muted">Fix anything we got wrong. We use this to decide what matters to you.</p>
          </header>

          <CompanyCard company={company} onChange={setCompany} sample={isSample} />

          {isSample && (
            <p className={`faint ${s.small}`}>
              Sample profile: in sample mode every site reads as Fieldnote, an invented startup.
            </p>
          )}

          <div className={s.actions}>
            <div className={s.hints} aria-live="polite">
              {n === 0 && <p className={s.hint}>Add at least one competitor to watch.</p>}
              {n > 0 && n < 3 && <p className={`muted ${s.hint}`}>Three to five competitors works best.</p>}
              {nameMissing && <p className={s.hint}>Add your company name.</p>}
              {saveError && (
                <p className="error">
                  We could not save your profile. {saveError}
                </p>
              )}
            </div>
            <div className={s.buttons}>
              <button type="button" className="btn btn-quiet" onClick={startOver} disabled={saving}>
                Start over
              </button>
              <button type="button" className="btn btn-primary btn-big" onClick={confirm} disabled={blocked || saving}>
                {saving ? <><span className={`spinner ${s.btnSpin}`} aria-hidden /> Saving</> : saveError ? "Try again" : "Looks right"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className={`${s.column} ${s.hero}`}>
        <div className="fade-up">
          <h1 className={s.headline}>Your marketing team that never sleeps.</h1>
          <p className={`muted ${s.sub}`}>
            Paste your website. We watch your market and make the post when something moves. You pay only for what you
            approve.
          </p>
        </div>

        {saved && (
          <p className={`muted ${s.saved} fade-up`}>
            <span className="dot is-live" aria-hidden />
            Watching for {saved.name}.{" "}
            <Link href="/" className={s.savedLink}>
              Go to Live →
            </Link>
          </p>
        )}

        <form className={`${s.form} fade-up`} onSubmit={submit} noValidate>
          <label htmlFor="site" className={s.label}>
            Your website
          </label>
          <div className={s.formRow}>
            <input
              id="site"
              className={`input ${s.siteInput}`}
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="yourstartup.com"
              value={raw}
              disabled={busy}
              aria-invalid={invalid || undefined}
              aria-describedby={invalid ? "site-hint" : undefined}
              onChange={(e) => {
                setRaw(e.target.value);
                if (invalid) setInvalid(false);
              }}
            />
            <button type="submit" className="btn btn-primary btn-big" disabled={!raw.trim() || busy}>
              {busy ? "Reading" : "Start watching"}
            </button>
          </div>
          {invalid && (
            <p id="site-hint" className={s.hint}>
              That does not look like a website. Try something like yourstartup.com.
            </p>
          )}
        </form>

        {phase === "reading" && (
          <div className={s.loading} aria-live="polite">
            <ol className={s.steps}>
              {STEPS.map((label, i) => (
                <li key={label} className={s.step} data-state={i < step ? "done" : i === step ? "now" : "next"}>
                  {i < step ? <span className={s.tick} aria-hidden>✓</span> : i === step ? <span className="spinner" aria-hidden /> : <span className={s.pending} aria-hidden />}
                  {label}
                </li>
              ))}
            </ol>
            <CompanyCardSkeleton />
          </div>
        )}

        {phase === "error" && (
          <div className={`error ${s.errorBox} fade-up`} role="alert">
            <p>We could not read that site. {error}</p>
            <button type="button" className="btn btn-small" onClick={() => {
              const url = toUrl(raw);
              if (url) read(url);
            }}>
              Try again
            </button>
          </div>
        )}

        <p className={`faint ${s.small} ${s.compliance}`}>
          We read public pages only. Everything we make is new: we never reuse anyone&apos;s footage, music or words.
        </p>
      </div>
    </div>
  );
}
