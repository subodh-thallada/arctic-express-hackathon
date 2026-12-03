"use client";
// The side panel, after the team's earlier many-minions shell (f94831f), turned light: it has no surface of its
// own and sits on the white page beside the one inset window. Four places are real and switch one view state;
// the foot utilities are inert on purpose.
import { ChartNoAxesColumn, CreditCard, Ellipsis, LogOut, PanelLeft, Radar, Share2, SlidersHorizontal, SquarePlay, Workflow, type LucideIcon } from "lucide-react";
import type { Wallet } from "@/lib/api";
import { SUBSCRIPTION } from "@/lib/plans";
import { useWallet } from "./useWallet";
import s from "./shell.module.css";

export type ViewId = "canvas" | "monitors" | "library" | "knowledge" | "subscription";
export const VIEWS: { id: ViewId; label: string; icon: LucideIcon }[] = [
  { id: "canvas", label: "Canvas", icon: Workflow },
  { id: "monitors", label: "Monitors", icon: Radar },
  { id: "library", label: "Library", icon: SquarePlay },
  { id: "knowledge", label: "Knowledge", icon: Share2 },
  { id: "subscription", label: "Subscription", icon: CreditCard },
];
const FOOT: { label: string; icon: LucideIcon }[] = [
  { label: "Usage", icon: ChartNoAxesColumn },
  { label: "Settings", icon: SlidersHorizontal },
  { label: "Sign out", icon: LogOut },
];
// The room the panel takes from the window, open and shut.
export const SIDE = { open: 244, shut: 64 };

export function Bolt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="16 18 88 84" aria-hidden>
      <defs>
        <linearGradient id="kairosBolt" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--bolt-1)" /><stop offset="45%" stopColor="var(--bolt-2)" /><stop offset="78%" stopColor="var(--bolt-3)" /><stop offset="100%" stopColor="var(--bolt-4)" />
        </linearGradient>
      </defs>
      <path d="M 80 26 L 24 60 L 51 60 L 43 94 L 96 60 L 69 60 Z" fill="url(#kairosBolt)" stroke="url(#kairosBolt)" strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function Sidebar({ view, onView, open, onToggle, workspace, seed }: {
  view: ViewId;
  onView: (v: ViewId) => void;
  open: boolean;
  onToggle: () => void;
  workspace?: { name: string; domain: string };
  seed?: Wallet | null; // the canvas's own copy of the wallet, so the card follows a yes at once
}) {
  const ws = workspace?.name ? workspace : SUBSCRIPTION.workspace;
  const { wallet } = useWallet(seed);
  return (
    <nav className={s.side} data-shut={!open || undefined} aria-label="Kairos" data-ui>
      <div className={s.head}>
        {open ? (
          <>
            <Bolt className={s.bolt} />
            <span className={s.word}>Kairos</span>
            <button type="button" className={s.toggle} onClick={onToggle} aria-label="Collapse the menu" title="Collapse"><PanelLeft /></button>
          </>
        ) : (
          <button type="button" className={s.toggle} onClick={onToggle} aria-label="Open the menu" title="Open"><Bolt className={s.bolt} /></button>
        )}
      </div>
      <ul className={s.items}>
        {VIEWS.map((v) => (
          <li key={v.id}>
            <button type="button" className={s.item} aria-current={view === v.id ? "page" : undefined} title={open ? undefined : v.label} onClick={() => onView(v.id)}>
              <v.icon />{open && <span>{v.label}</span>}
            </button>
          </li>
        ))}
      </ul>
      <ul className={`${s.items} ${s.foot}`}>
        {FOOT.map((f) => (
          <li key={f.label}>
            <button type="button" className={s.item} data-inert="" title={open ? undefined : f.label}><f.icon />{open && <span>{f.label}</span>}</button>
          </li>
        ))}
      </ul>
      {open && wallet && (
        <button type="button" className={s.plan} onClick={() => onView("subscription")} aria-label={`Plan: ${wallet.plan}, ${wallet.credits} credits. Open Subscription`}>
          <small>Plan</small>
          <b>{wallet.plan}</b>
          <span className={s.planUse}>{wallet.credits} {wallet.credits === 1 ? "credit" : "credits"} left</span>
        </button>
      )}
      <div className={s.acct} title={open ? undefined : `${ws.name} · ${ws.domain}`}>
        <span className={s.avatar} aria-hidden>{ws.name.slice(0, 1).toUpperCase()}</span>
        {open && <span className={s.who}><b>{ws.name}</b><small>{ws.domain}</small></span>}
        {open && <Ellipsis className={s.more} aria-hidden />}
      </div>
    </nav>
  );
}
