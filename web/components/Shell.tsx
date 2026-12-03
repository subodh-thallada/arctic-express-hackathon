"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api, isSample } from "@/lib/api";
import s from "./Shell.module.css";

const STEPS = [
  { href: "/", label: "Start" },
  { href: "/live", label: "Live" },
  { href: "/proposal/latest", label: "Proposal" },
  { href: "/plan", label: "Plan" },
];

// Screens call this after anything that moves credits, so the chip in the nav follows.
export function notifyWallet() {
  window.dispatchEvent(new Event("wallet-changed"));
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    const load = () => api.getWallet().then((w) => setCredits(w.credits)).catch(() => setCredits(null));
    load();
    window.addEventListener("wallet-changed", load);
    return () => window.removeEventListener("wallet-changed", load);
  }, []);

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href.replace("/latest", "")));

  return (
    <>
      <header className={s.bar}>
        <Link href="/" className={`glass ${s.mark}`} aria-label="Home">
          <svg viewBox="125 51 256 409" width="16" height="26" aria-hidden>
            <path fill="none" stroke="currentColor" strokeWidth="44" strokeLinecap="round" strokeLinejoin="round" d="M317.1 79.3L284 266.5A66 66 0 1 1 281 232.4L353.5 431.7" />
          </svg>
        </Link>
        <nav className={`glass ${s.pill}`}>
          {STEPS.map((st) => (
            <Link key={st.href} href={st.href} className={s.link} aria-current={active(st.href) ? "page" : undefined}>
              {st.label}
            </Link>
          ))}
        </nav>
        <div className={s.right}>
          {isSample && (
            <button
              className="badge"
              title="Everything on screen is sample data. Click to start the sample over."
              onClick={() => { api.resetSample(); window.location.href = "/"; }}
            >
              Sample data · reset
            </button>
          )}
          <Link href="/plan" className={`glass ${s.credits}`}>
            <span className="mono">{credits ?? "–"}</span> credits
          </Link>
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}
