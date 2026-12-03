"use client";
import { useEffect, useRef, useState } from "react";
import { api, CHANNELS, THRESHOLD, type Channel, type Mode } from "@/lib/api";
import { Saved, errorText, isTyping, useEnter, useSaved } from "./shared";
import s from "./company.module.css";

type Choice = Mode["mode"];
type Timing = NonNullable<Mode["videoTiming"]>;

const CHOICES: { id: Choice; key: string; title: string; body: string }[] = [
  { id: "approve", key: "R", title: "Review", body: "You see each pack first. Yes costs credits, no is free." },
  { id: "autopilot", key: "A", title: "Autopilot", body: "Kairos posts on its own, inside the limits you set." },
];
const TIMINGS: { id: Timing; label: string }[] = [
  { id: "on_accept", label: "Make the video when I accept (default)" },
  { id: "first", label: "Make the video first" },
];

export function PostStep({ firstRun, onDone }: { firstRun: boolean; onDone?: () => void }) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [choice, setChoice] = useState<Choice>("approve");
  const [budget, setBudget] = useState("");
  const [channels, setChannels] = useState<Channel[]>([]);
  const [timing, setTiming] = useState<Timing>("on_accept");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, flash] = useSaved();

  const load = () => {
    setLoadError(null);
    api
      .getMode()
      .then((m) => {
        setMode(m);
        setChoice(m.mode);
        setBudget(String(m.dailyBudget));
        setChannels(m.channels);
        setTiming(m.videoTiming ?? "on_accept");
      })
      .catch((e: unknown) => setLoadError(errorText(e)));
  };
  useEffect(load, []);

  const n = Number(budget);
  const budgetOk = Number.isInteger(n) && n >= 1;
  const auto = choice === "autopilot";
  const problem = !auto ? null : !budgetOk ? "Set a daily limit of 1 credit or more." : channels.length === 0 ? "Pick at least one channel." : null;

  const save = () => {
    if (!mode || saving || problem) return;
    const next: Mode = {
      ...mode,
      mode: choice,
      // Review mode keeps the last good limit so switching back to Autopilot restores it.
      dailyBudget: budgetOk ? n : mode.dailyBudget,
      channels: channels.length ? channels : mode.channels,
      videoTiming: timing,
    };
    setSaving(true);
    setSaveError(null);
    api
      .setMode(next)
      .then((m) => {
        setMode(m);
        window.dispatchEvent(new Event("wallet-changed"));
        if (firstRun) onDone?.();
        else flash();
      })
      .catch((e: unknown) => setSaveError(errorText(e)))
      .finally(() => setSaving(false));
  };

  const saveRef = useRef(save);
  saveRef.current = save;
  useEnter(mode ? () => saveRef.current() : null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      const hit = CHOICES.find((c) => c.key.toLowerCase() === e.key.toLowerCase());
      if (!hit) return;
      e.preventDefault();
      setChoice(hit.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleChannel = (c: Channel) =>
    setChannels((cs) => (cs.includes(c) ? cs.filter((x) => x !== c) : [...cs, c]));

  if (loadError)
    return (
      <div className="error" role="alert">
        We could not load how Kairos posts. {loadError}{" "}
        <button type="button" className="btn btn-small" onClick={load}>Try again</button>
      </div>
    );
  if (!mode) return <div className="state"><span className="spinner" aria-label="Loading" /></div>;

  return (
    <form
      className={s.step}
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      noValidate
    >
      <header className={s.head}>
        <h1>How should Kairos post?</h1>
        <p className="muted">You can change this any time.</p>
      </header>

      <div className={s.choices} role="radiogroup" aria-label="How Kairos posts">
        {CHOICES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={choice === c.id}
            className={s.choice}
            onClick={() => setChoice(c.id)}
          >
            <span className={s.choiceTop}>
              <span className={s.choiceTitle}>{c.title}</span>
              <kbd>{c.key}</kbd>
            </span>
            <span className={s.choiceBody}>{c.body}</span>
          </button>
        ))}
      </div>

      {auto && (
        <div className={s.card}>
          <p className={s.sentence}>
            Post without asking when the score is {THRESHOLD.propose} or more, at most{" "}
            <input
              className={`input ${s.inlineNum}`}
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={budget}
              aria-label="Credits a day"
              aria-invalid={!budgetOk || undefined}
              onChange={(e) => setBudget(e.target.value)}
            />{" "}
            credits a day, on{" "}
            {CHANNELS.map((c, i) => (
              <span key={c.id} className={s.inlineChip}>
                <button
                  type="button"
                  className={`chip ${s.toggleChip}`}
                  aria-pressed={channels.includes(c.id)}
                  onClick={() => toggleChannel(c.id)}
                >
                  {c.label}
                </button>
                {i < CHANNELS.length - 1 ? " " : ""}
              </span>
            ))}
            .
          </p>
        </div>
      )}

      <section className={s.card} aria-labelledby="ps-video">
        <h2 id="ps-video" className="eyebrow">Video</h2>
        <div className={s.segment} role="radiogroup" aria-labelledby="ps-video">
          {TIMINGS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={timing === t.id}
              className={s.segmentItem}
              onClick={() => setTiming(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <div className={s.footer}>
        <div aria-live="polite">
          {problem && <p className={s.hint}>{problem}</p>}
          {saveError && <p className="error">We could not save this. {saveError}</p>}
        </div>
        <div className={s.footerActions}>
          {!firstRun && <Saved show={saved} />}
          <button type="submit" className="btn btn-primary btn-big" disabled={saving || !!problem}>
            {saving ? <><span className={`spinner ${s.btnSpin}`} aria-hidden /> Saving</> : firstRun ? "Finish" : "Save"}
            {!saving && <kbd className={s.kbdOnInk}>↵</kbd>}
          </button>
        </div>
      </div>
    </form>
  );
}
