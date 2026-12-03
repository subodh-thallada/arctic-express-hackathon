"use client";

import { useEffect, useRef, type RefObject } from "react";

type Camera = Readonly<{ x: number; y: number; scale: number }>;
/** A press's ring has no `wake`; a swing's wake ripple carries its strength, 0..1. */
export type Ripple = { x: number; y: number; start: number; wake?: number };

/** How fast a press's ring travels outward, in screen pixels per millisecond. */
export const WAVE_SPEED = 0.8;
/** How long a ring lives before it has faded out: long enough to cross the whole canvas. */
export const WAVE_MS = 2800;
/** How wide the band of dots the ring moves is. */
const WAVE_BAND = 40;
/** How far a dot on the ring is nudged outward. Felt more than seen: the dots never grow or change colour. */
export const WAVE_PUSH = 2.5;
/** The dots' own strength: the field has to read as a field, never as a pattern. */
const BASE_ALPHA = 0.45;

/** A dragged node's wake: shorter-lived than a press, but at full swing it pushes the dots just as far. */
export const WAKE_SPEED = 0.45;
const WAKE_BAND = 24;
export const WAKE_MS = 1400;
/** At full strength this matches WAVE_PUSH; the felt difference from a press is speed and lifetime, not size. */
export const WAKE_PUSH = WAVE_PUSH;
/** A trail drops a ripple no closer together than this, in screen px, so a slow drag does not flood the field. */
export const WAKE_SPACING = 18;
/** The drag speed, in px/ms, at which a wake reaches full strength. */
export const WAKE_FULL_SPEED = 1.0;
/** Below this speed a drag is too slow to leave any wake at all. */
const WAKE_MIN_SPEED = 0.15;
/** The most wake ripples alive at once; a long swing drops the oldest rather than piling up. */
const WAKE_MAX = 64;

/**
 * How far one dot at screen point (x, y) is nudged at `now` by the rings passing through it, written
 * into `out` rather than returned, so the draw loop's per-dot, per-frame call allocates nothing. Zero
 * for a dot no ring is touching, which is how the field knows it can draw that dot in the shared path.
 * Every ripple's push is folded into one shift and then clamped to `WAVE_PUSH`, so any number of
 * overlapping rings (a press, a trail of wakes) never nudge a dot further than a single ring would.
 */
function dotShiftInto(x: number, y: number, now: number, ripples: readonly Ripple[], out: { dx: number; dy: number }) {
  out.dx = 0; out.dy = 0;
  for (const ripple of ripples) {
    const wake = ripple.wake;
    const ms = wake === undefined ? WAVE_MS : WAKE_MS;
    const t = now - ripple.start;
    if (t < 0 || t > ms) continue;
    const speed = wake === undefined ? WAVE_SPEED : WAKE_SPEED;
    const band = wake === undefined ? WAVE_BAND : WAKE_BAND;
    const ox = x - ripple.x, oy = y - ripple.y;
    const r = t * speed;
    // Cheap reject on the squared distance, before the sqrt in Math.hypot: this dot is nowhere near
    // the ring's current radius. This runs once per dot per frame, so skipping the sqrt on the
    // (usual) miss is worth it.
    const inner = Math.max(0, r - band * 3), outer = r + band * 3;
    const distSq = ox * ox + oy * oy;
    if (distSq < inner * inner || distSq > outer * outer) continue;
    const d = Math.hypot(ox, oy) || 1;
    const fade = 1 - t / ms;
    const k = Math.exp(-(((d - r) / band) ** 2)) * fade;
    if (k < 0.04) continue;
    const push = wake === undefined ? WAVE_PUSH : WAKE_PUSH * wake;
    out.dx += (ox / d) * push * k; out.dy += (oy / d) * push * k;
  }
  const mag = Math.hypot(out.dx, out.dy);
  if (mag > WAVE_PUSH) { const s = WAVE_PUSH / mag; out.dx *= s; out.dy *= s; }
}

/** The allocating form of `dotShiftInto`, kept for callers (tests included) that just want a value back. */
export function dotShift(x: number, y: number, now: number, ripples: readonly Ripple[]) {
  const out = { dx: 0, dy: 0 };
  dotShiftInto(x, y, now, ripples, out);
  return out;
}

/**
 * Whether a point that has moved from `last` to `at` has gone far enough to drop another wake
 * ripple, and how strong that ripple should be. `last`/`at` can be given in world units, with `scale`
 * converting the distance between them to the screen pixels that `WAKE_SPACING`/`WAKE_FULL_SPEED` are
 * tuned in — that keeps the felt spacing and speed the same at any zoom level, and, since the camera's
 * pan never moves a node in world space, a camera-only change is exactly zero distance here regardless
 * of `scale`. Callers that already have screen coordinates just omit `scale` (it defaults to 1). A
 * slow drag is silent (strength 0, still spaced out so it keeps recording); a fast one reaches full
 * strength at `WAKE_FULL_SPEED`. The first call for a new drag has no `last` yet, so it only records
 * the starting point.
 */
export function wakeDrop(
  last: { x: number; y: number; t: number } | null,
  at: { x: number; y: number },
  now: number,
  scale = 1,
): { drop: boolean; strength: number; next: { x: number; y: number; t: number } | null } {
  if (!last) return { drop: false, strength: 0, next: { x: at.x, y: at.y, t: now } };
  const dist = Math.hypot(at.x - last.x, at.y - last.y) * scale;
  if (dist < WAKE_SPACING) return { drop: false, strength: 0, next: last };
  const speed = dist / Math.max(now - last.t, 1);
  const strength = speed < WAKE_MIN_SPEED ? 0 : Math.min(1, speed / WAKE_FULL_SPEED);
  return { drop: true, strength, next: { x: at.x, y: at.y, t: now } };
}

/**
 * Which node the wake should be tracking now, given who is currently held and whether the
 * previously-tracked node (if any) still has an offset (still swinging, or springing back home). A
 * camera pan or zoom never appears here at all — it isn't part of this decision — so it can never
 * start, end, or hand off a swing. When the tracked id changes (a new hold, or the old one settling),
 * the caller must drop its wake trail so the new id's first call starts silent rather than inheriting
 * a distance computed against a different node's last position.
 */
export function nextSwungId(prevId: string | null, holding: string | null, hasOffset: boolean): string | null {
  const id = holding ?? prevId;
  return id && hasOffset ? id : null;
}

/**
 * The ground the Map is laid on: plain grey dots on a canvas.
 *
 * The dots are laid in world units and carried by the camera, so a pan moves the field with the
 * objects on it and reads as travel rather than a redraw. A press sends one faint ring out through
 * them, nudging the dots a couple of pixels and letting them settle: the field heard the press, and
 * nothing more. Dragging a node through the field leaves the same kind of trace behind it, quieter
 * and shorter-lived, like something swung through water. It does not run for a person who asks for
 * reduced motion, and nothing animates while no ring is passing, so a still Map costs one draw per
 * camera move and no frames at all.
 */
export function DotField({ camera, pitch, radius, opacity, host, className, stir: stirRef }: {
  camera: Camera;
  /** Distance between dots, in world units. */
  pitch: number;
  /** Dot radius on screen, in pixels. */
  radius: number;
  /** 0 hides the field entirely; the survey view fades it out. */
  opacity: number;
  host: RefObject<HTMLElement | null>;
  className?: string;
  /** Set by the field itself: call it with a screen point and 0..1 strength to leave a wake there. */
  stir?: RefObject<((x: number, y: number, strength: number) => void) | null>;
}) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  // The latest camera and strength, read by frames the effect schedules without re-subscribing.
  const view = useRef({ camera, pitch, radius, opacity });
  const redraw = useRef<() => void>(() => {});
  useEffect(() => {
    view.current = { camera, pitch, radius, opacity };
    redraw.current();
  }, [camera, pitch, radius, opacity]);

  useEffect(() => {
    const element = canvas.current, surface = host.current;
    if (!element || !surface) return;
    const context = element.getContext("2d");
    if (!context) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ripples: Ripple[] = [];
    // Reused across every dot of every frame so the hot loop below allocates nothing.
    const shift = { dx: 0, dy: 0 };
    let frame = 0;

    const draw = (now: number) => {
      frame = 0;
      const { camera: cam, pitch: step0, radius: r, opacity: strength } = view.current;
      const width = element.clientWidth, height = element.clientHeight, ratio = window.devicePixelRatio || 1;
      if (element.width !== Math.round(width * ratio) || element.height !== Math.round(height * ratio)) {
        element.width = Math.round(width * ratio);
        element.height = Math.round(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      const step = step0 * cam.scale;
      if (strength <= 0 || step < 4) return;
      // Ripples expire on their own lifetime (a press and a wake differ), so this compacts in place
      // rather than assuming the oldest entry at the front is the next to go.
      let kept = 0;
      for (const ripple of ripples) {
        const ms = ripple.wake === undefined ? WAVE_MS : WAKE_MS;
        if (now - ripple.start <= ms) ripples[kept++] = ripple;
      }
      ripples.length = kept;
      const startX = (((cam.x % step) + step) % step) + r, startY = (((cam.y % step) + step) % step) + r;

      const path = new Path2D();
      for (let y = startY - step; y < height + step; y += step) {
        for (let x = startX - step; x < width + step; x += step) {
          if (ripples.length) dotShiftInto(x, y, now, ripples, shift); else { shift.dx = 0; shift.dy = 0; }
          path.moveTo(x + shift.dx + r, y + shift.dy);
          path.arc(x + shift.dx, y + shift.dy, r, 0, Math.PI * 2);
        }
      }
      context.globalAlpha = BASE_ALPHA * strength;
      context.fillStyle = getComputedStyle(element).color;
      context.fill(path);
      context.globalAlpha = 1;
      if (ripples.length) frame = requestAnimationFrame(draw);
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(draw); };
    redraw.current = request;

    const onDown = (event: PointerEvent) => {
      if (still.matches) return;
      const box = element.getBoundingClientRect();
      ripples.push({ x: event.clientX - box.left, y: event.clientY - box.top, start: performance.now() });
      request();
    };
    const resize = new ResizeObserver(request);
    resize.observe(element);
    surface.addEventListener("pointerdown", onDown, { passive: true });
    request();
    if (stirRef) {
      stirRef.current = (x, y, strength) => {
        if (still.matches || strength <= 0) return;
        let wakes = 0, oldest = -1;
        for (let i = 0; i < ripples.length; i++) {
          if (ripples[i]!.wake !== undefined) { wakes++; if (oldest === -1) oldest = i; }
        }
        if (wakes >= WAKE_MAX && oldest !== -1) ripples.splice(oldest, 1);
        ripples.push({ x, y, start: performance.now(), wake: Math.min(1, strength) });
        request();
      };
    }
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      surface.removeEventListener("pointerdown", onDown);
      redraw.current = () => {};
      if (stirRef) stirRef.current = null;
    };
  }, [host, stirRef]);

  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
