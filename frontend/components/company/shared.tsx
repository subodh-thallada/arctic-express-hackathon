"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import s from "./company.module.css";

// Other screens (the watch chips above the pipeline) listen for this so both lists stay the same.
export const WATCHES_CHANGED = "watches-changed";

export function errorText(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

export function toUrl(raw: string): string | null {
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

// Shortcuts must not fire while the user is typing; Enter also belongs to a focused button or link.
export function isTyping(t: EventTarget | null, enter = false): boolean {
  if (!(t instanceof HTMLElement)) return false;
  const owners = enter ? ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"] : ["INPUT", "TEXTAREA", "SELECT"];
  return t.isContentEditable || owners.includes(t.tagName);
}

export function useEnter(onEnter: (() => void) | null) {
  const ref = useRef(onEnter);
  ref.current = onEnter;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || isTyping(e.target, true)) return;
      if (!ref.current) return;
      e.preventDefault();
      ref.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

export function useSaved(): [boolean, () => void] {
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const flash = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setSaved(true);
    timer.current = setTimeout(() => setSaved(false), 2000);
  }, []);
  return [saved, flash];
}

export function Saved({ show }: { show: boolean }) {
  return (
    <span className={s.saved} aria-live="polite">
      {show ? "Saved" : ""}
    </span>
  );
}

export function Switch({ on, label, onChange, disabled }: { on: boolean; label: string; onChange: (on: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={s.switch}
      disabled={disabled}
      onClick={() => onChange(!on)}
    >
      <span className={s.knob} aria-hidden />
    </button>
  );
}
