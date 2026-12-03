"use client";
import { useLayoutEffect, useRef } from "react";
import { arrive, sight } from "./motion/shared";
import s from "./canvas.module.css";

/** A video Keenable found that a new one can be modelled on. */
export type Reference = { id: string; thumbUrl: string; sourceName: string; sourceLogo?: string; views?: string; ageLabel?: string; format?: string; url?: string };

const line = (r: Reference) => [r.views && `${r.views} views`, r.format].filter(Boolean).join(" · ");

/**
 * The reference's 9:16 still with its source's mark in the corner. `at` is where it sits: small on the
 * shelf, larger on the found card, a corner chip on the video tile. Shown somewhere new, the same
 * reference travels there from where it was last seen (motion/shared.ts).
 */
export function RefThumb({ r, at }: { r: Reference; at: "shelf" | "card" | "tile" }) {
  const el = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const node = el.current;
    if (!node) return;
    arrive(r.id, node);
    return () => sight(r.id, node);
  }, [r.id, at]);
  useLayoutEffect(() => {
    if (el.current && !el.current.getAnimations().length) sight(r.id, el.current);
  });
  return (
    <span ref={el} className={s.ref} data-at={at} data-ref={r.id}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.refArt} src={r.thumbUrl} alt="" draggable={false} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {r.sourceLogo && <img className={s.refMark} src={r.sourceLogo} alt={r.sourceName} draggable={false} />}
      {at === "tile" && <em className={s.refWord}>reference</em>}
      {at === "shelf" && line(r) && <span className={s.refTip} role="tooltip">{line(r)}</span>}
    </span>
  );
}

/** What Keenable has found so far, newest last: at most four small stills, overlapping like the Past pile. */
export function RefShelf({ refs }: { refs: Reference[] }) {
  return (
    <div className={s.refShelf}>
      {refs.slice(-4).map((r) => <RefThumb key={r.id} r={r} at="shelf" />)}
    </div>
  );
}
