"use client";
import { useEffect, useRef, useState } from "react";
import { api, type Company, type Workspace } from "@/lib/api";
import { Saved, errorText, toUrl, useEnter, useSaved } from "./shared";
import s from "./company.module.css";

// Same ceiling the first Start screen used, so a profile saved there still fits here.
const MAX_COMPETITORS = 5;

type Text = "sells" | "audience" | "tone";
const FIELDS: { key: Text; label: string; placeholder: string }[] = [
  { key: "sells", label: "What you sell", placeholder: "The thing people pay you for" },
  { key: "audience", label: "Who it is for", placeholder: "The people who buy it" },
  { key: "tone", label: "Tone", placeholder: "How you sound, in a few words" },
];

export function CompanyStep({ firstRun, onNext, onDone }: { firstRun: boolean; onNext: () => void; onDone?: () => void }) {
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [raw, setRaw] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [reading, setReading] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, flash] = useSaved();
  const run = useRef(0);

  // On first run the user may come back here after saving, so the saved profile is reloaded too.
  useEffect(() => {
    api
      .getCompany()
      .then((c) => {
        if (c) {
          setCompany(c);
          setRaw(c.url);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const read = (e: React.FormEvent) => {
    e.preventDefault();
    const url = toUrl(raw);
    if (!url) return setInvalid(true);
    setInvalid(false);
    setReadError(null);
    setReading(true);
    const id = ++run.current;
    api
      .readSite(url)
      .then((c) => {
        if (id !== run.current) return;
        setCompany(c);
        // First run: "Start watching" saves what was read and goes straight to the agents;
        // the steps stay on Start for editing later.
        if (firstRun) return api.saveCompany(c).then(() => onDone?.());
      })
      .catch((err: unknown) => id === run.current && setReadError(errorText(err)))
      .finally(() => id === run.current && setReading(false));
  };

  const nameMissing = company ? !company.name.trim() : false;

  const save = () => {
    if (!company || saving || nameMissing) return;
    const clean: Company = {
      ...company,
      name: company.name.trim(),
      sells: company.sells.trim(),
      audience: company.audience.trim(),
      tone: company.tone.trim(),
    };
    setSaving(true);
    setSaveError(null);
    api
      .saveCompany(clean)
      .then((c) => {
        setCompany(c);
        if (firstRun) onNext();
        else flash();
      })
      .catch((err: unknown) => setSaveError(errorText(err)))
      .finally(() => setSaving(false));
  };

  useEnter(company && !reading ? save : null);

  if (loading) return <div className="state"><span className="spinner" aria-label="Loading" /></div>;

  return (
    <div className={s.step}>
      <header className={s.head}>
        <h1>{firstRun ? "Paste your website. Kairos starts watching." : "Paste your website."}</h1>
        <p className="muted">We read it and fill in the fields below. You can edit everything.</p>
      </header>

      <form className={s.paste} onSubmit={read} noValidate>
        <label htmlFor="cs-site" className="eyebrow">Your website</label>
        <div className={s.pasteRow}>
          <input
            id="cs-site"
            className={`input ${s.big}`}
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="yourstartup.com"
            value={raw}
            disabled={reading}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? "cs-site-hint" : undefined}
            onChange={(e) => {
              setRaw(e.target.value);
              if (invalid) setInvalid(false);
            }}
          />
          <button type="submit" className={`btn btn-big ${company ? "" : "btn-primary"}`} disabled={!raw.trim() || reading}>
            {reading ? <><span className={`spinner ${s.btnSpin}`} aria-hidden /> Reading</> : company ? "Read again" : firstRun ? "Start watching" : "Read my site"}
          </button>
        </div>
        {invalid && (
          <p id="cs-site-hint" className={s.hint}>That does not look like a website. Try something like yourstartup.com.</p>
        )}
        {readError && <p className="error" role="alert">We could not read that site. {readError}</p>}
      </form>

      {firstRun && !company && !reading && <SampleWorkspaces onDone={onDone} />}

      {company && (
        <form
          className={s.stack}
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          noValidate
        >
          <CompanyFields company={company} onChange={setCompany} />
          <Guardrails never={company.never ?? []} onChange={(never) => setCompany({ ...company, never })} />

          <div className={s.footer}>
            <div aria-live="polite">
              {nameMissing && <p className={s.hint}>Add your company name.</p>}
              {saveError && <p className="error">We could not save your profile. {saveError}</p>}
            </div>
            <div className={s.footerActions}>
              {!firstRun && <Saved show={saved} />}
              <button type="submit" className="btn btn-primary btn-big" disabled={saving || nameMissing}>
                {saving ? <><span className={`spinner ${s.btnSpin}`} aria-hidden /> Saving</> : firstRun ? "Next" : "Save"}
                {!saving && <kbd className={s.kbdOnInk}>↵</kbd>}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

function SampleWorkspaces({ onDone }: { onDone?: () => void }) {
  const [list, setList] = useState<Workspace[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getWorkspaces().then((w) => setList(w.list)).catch(() => setList([]));
  }, []);

  if (!list.length) return null;

  const open = (id: string) => {
    setBusy(id);
    setError(null);
    api
      .selectWorkspace(id)
      .then(() => {
        window.dispatchEvent(new Event("workspace-changed"));
        onDone?.();
      })
      .catch((e: unknown) => {
        setError(errorText(e));
        setBusy(null);
      });
  };

  return (
    <section className={s.samples} aria-label="Sample workspaces">
      <p className="muted">or open a sample workspace</p>
      <div className={s.sampleList}>
        {list.map((w) => (
          <button key={w.id} type="button" className={`btn ${s.sample}`} disabled={!!busy} onClick={() => open(w.id)}>
            <span>{w.name}</span>
            <span className={`mono ${s.sampleUrl}`}>{busy === w.id ? "Opening" : w.url.replace(/^https?:\/\//, "")}</span>
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
    </section>
  );
}

function CompanyFields({ company, onChange }: { company: Company; onChange: (c: Company) => void }) {
  const [draft, setDraft] = useState("");
  const set = <K extends keyof Company>(k: K, v: Company[K]) => onChange({ ...company, [k]: v });
  const full = company.competitors.length >= MAX_COMPETITORS;

  const add = () => {
    const name = draft.trim().replace(/,$/, "").trim();
    if (!name) return;
    const seen = company.competitors.some((c) => c.toLowerCase() === name.toLowerCase());
    if (!seen && !full) set("competitors", [...company.competitors, name]);
    setDraft("");
  };

  return (
    <section className={s.card} aria-label="Your company">
      <div className={s.field}>
        <label htmlFor="cs-name" className="eyebrow">Name</label>
        <input
          id="cs-name"
          className={`input ${s.nameInput}`}
          value={company.name}
          placeholder="Company name"
          onChange={(e) => set("name", e.target.value)}
        />
        <span className={`mono ${s.url}`}>{company.url}</span>
      </div>

      {FIELDS.map((f) => (
        <div key={f.key} className={s.field}>
          <label htmlFor={`cs-${f.key}`} className="eyebrow">{f.label}</label>
          <input
            id={`cs-${f.key}`}
            className="input"
            value={company[f.key]}
            placeholder={f.placeholder}
            onChange={(e) => set(f.key, e.target.value)}
          />
        </div>
      ))}

      <div className={s.field}>
        <label htmlFor="cs-competitor" className="eyebrow">Competitors</label>
        <ul className={s.chips}>
          {company.competitors.map((c, i) => (
            <li key={`${i}-${c}`} className="chip">
              {c}
              <button
                type="button"
                className={s.chipX}
                onClick={() => set("competitors", company.competitors.filter((_, j) => j !== i))}
                aria-label={`Remove ${c}`}
              >
                ×
              </button>
            </li>
          ))}
          {!full && (
            <li className={s.chipAdd}>
              <input
                id="cs-competitor"
                className={`input ${s.small}`}
                value={draft}
                placeholder={company.competitors.length ? "Add another" : "Add a competitor"}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    add();
                  }
                }}
                onBlur={add}
              />
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}

function Guardrails({ never, onChange }: { never: string[]; onChange: (n: string[]) => void }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const t = draft.trim();
    if (!t) return;
    if (!never.some((n) => n.toLowerCase() === t.toLowerCase())) onChange([...never, t]);
    setDraft("");
  };

  return (
    <section className={s.card} aria-labelledby="cs-never">
      <h2 id="cs-never" className={s.cardTitle}>Kairos will never…</h2>
      {never.length > 0 && (
        <ul className={s.rows}>
          {never.map((n, i) => (
            <li key={`${i}-${n}`} className={s.row}>
              <span>{n}</span>
              <button
                type="button"
                className={`btn btn-quiet btn-small ${s.rowX}`}
                onClick={() => onChange(never.filter((_, j) => j !== i))}
                aria-label={`Remove: ${n}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        className="input"
        value={draft}
        placeholder="Add something Kairos must never do"
        aria-label="Add a rule"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add();
          }
        }}
        onBlur={add}
      />
    </section>
  );
}
