"use client";
import { useEffect } from "react";
import s from "./Overlay.module.css";

// A panel over the dashboard: "panel" (wide, for a pack) or "drawer" (narrow, for plan and mode).
export function Overlay({ kind, label, onClose, children }: { kind: "panel" | "drawer"; label: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);
  return (
    <div className={s.root} role="dialog" aria-modal="true" aria-label={label}>
      <div className={s.backdrop} onClick={onClose} />
      <section className={`${s.sheet} ${kind === "panel" ? s.panel : s.drawer}`}>{children}</section>
    </div>
  );
}
