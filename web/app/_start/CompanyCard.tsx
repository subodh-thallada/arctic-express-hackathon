"use client";
import { useState } from "react";
import type { Company } from "@/lib/api";
import s from "../start.module.css";

type Text = "sells" | "audience" | "tone" | "team";
const FIELDS: { key: Text; label: string; placeholder: string; long?: boolean }[] = [
  { key: "sells", label: "What you sell", placeholder: "The thing people pay you for", long: true },
  { key: "audience", label: "Who it is for", placeholder: "The people who buy it", long: true },
  { key: "tone", label: "Tone", placeholder: "How you sound, in a few words" },
  { key: "team", label: "Team", placeholder: "Who makes the marketing today" },
];
export const MAX_COMPETITORS = 5;

export function CompanyCard({
  company,
  onChange,
  sample,
}: {
  company: Company;
  onChange: (c: Company) => void;
  sample: boolean;
}) {
  const [draft, setDraft] = useState("");
  const set = <K extends keyof Company>(k: K, v: Company[K]) => onChange({ ...company, [k]: v });

  const add = () => {
    const name = draft.trim().replace(/,$/, "").trim();
    if (!name) return;
    const seen = company.competitors.some((c) => c.toLowerCase() === name.toLowerCase());
    if (!seen && company.competitors.length < MAX_COMPETITORS) set("competitors", [...company.competitors, name]);
    setDraft("");
  };
  const remove = (i: number) => set("competitors", company.competitors.filter((_, j) => j !== i));
  const full = company.competitors.length >= MAX_COMPETITORS;

  return (
    <section className={`glass ${s.card} fade-up`} aria-label="Your company">
      <div className={s.cardHead}>
        <div className={s.cardTitle}>
          <span className="eyebrow">Your company</span>
          {sample && <span className="badge badge-accent">Sample</span>}
        </div>
        <input
          className={`input ${s.quiet} ${s.name}`}
          value={company.name}
          onChange={(e) => set("name", e.target.value)}
          aria-label="Company name"
          placeholder="Company name"
        />
        <span className={`mono faint ${s.url}`}>{company.url}</span>
      </div>

      <dl className={s.fields}>
        {FIELDS.map((f) => (
          <div key={f.key} className={s.row}>
            <dt>
              <label htmlFor={`f-${f.key}`} className={s.label}>{f.label}</label>
            </dt>
            <dd>
              {f.long ? (
                <textarea
                  id={`f-${f.key}`}
                  className={`input ${s.quiet}`}
                  rows={2}
                  value={company[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) => set(f.key, e.target.value)}
                />
              ) : (
                <input
                  id={`f-${f.key}`}
                  className={`input ${s.quiet}`}
                  value={company[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) => set(f.key, e.target.value)}
                />
              )}
            </dd>
          </div>
        ))}

        <div className={s.row}>
          <dt>
            <label htmlFor="f-competitor" className={s.label}>Competitors</label>
          </dt>
          <dd>
            <ul className={s.chips}>
              {company.competitors.map((c, i) => (
                <li key={`${i}-${c}`} className={`chip ${s.chipItem}`}>
                  {c}
                  <button type="button" className={s.chipX} onClick={() => remove(i)} aria-label={`Remove ${c}`}>
                    ×
                  </button>
                </li>
              ))}
              {!full && (
                <li className={s.addItem}>
                  <input
                    id="f-competitor"
                    className={`input ${s.quiet} ${s.addInput}`}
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
          </dd>
        </div>
      </dl>
    </section>
  );
}

export function CompanyCardSkeleton() {
  return (
    <div className={`glass ${s.card}`} aria-hidden>
      <div className={s.cardHead}>
        <div className="skeleton" style={{ width: 96, height: 12 }} />
        <div className="skeleton" style={{ width: "48%", height: 30, marginTop: 6 }} />
      </div>
      <div className={s.fields}>
        {[72, 58, 40, 46, 64].map((w, i) => (
          <div key={i} className={s.row}>
            <div className="skeleton" style={{ width: 92, height: 12 }} />
            <div className="skeleton" style={{ width: `${w}%`, height: 16 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
