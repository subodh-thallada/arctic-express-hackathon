"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export type View = { x: number; y: number; k: number };
const MIN = 0.35;
const MAX = 2;
const clamp = (k: number) => Math.min(MAX, Math.max(MIN, k));

// Pan and zoom for the canvas: pinch or wheel zooms around the pointer, two-finger scroll and
// dragging the background pan, and fit() frames a box.
export function useView(box: React.RefObject<HTMLDivElement | null>) {
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);

  const zoomAt = useCallback((f: number, px: number, py: number) => {
    setView((v) => {
      const k = clamp(v.k * f);
      return { k, x: px - ((px - v.x) * k) / v.k, y: py - ((py - v.y) * k) / v.k };
    });
  }, []);

  const fit = useCallback(
    (b: { x: number; y: number; w: number; h: number }, pad = 80) => {
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      // pad below 1 is a share of the window (0.12 leaves 12 % around the content), else pixels per side
      const [w, h] = pad < 1 ? [r.width * (1 - pad), r.height * (1 - pad)] : [r.width - pad * 2, r.height - pad * 2];
      // Never so small that rows are unreadable, never so large that a short canvas looks blown up.
      const k = Math.min(1.6, Math.max(0.6, Math.min(w / b.w, h / b.h)));
      setView({ k, x: r.width / 2 - (b.x + b.w / 2) * k, y: r.height / 2 - (b.y + b.h / 2) * k });
    },
    [box],
  );

  const zoomCenter = useCallback(
    (f: number) => {
      const r = box.current?.getBoundingClientRect();
      if (r) zoomAt(f, r.width / 2, r.height / 2);
    },
    [box, zoomAt],
  );

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      // A pinch arrives as ctrl+wheel; a mouse wheel moves in whole notches; anything else is a
      // two-finger scroll and pans.
      const mouseWheel = e.deltaX === 0 && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 50;
      if (e.ctrlKey || e.metaKey || mouseWheel) zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX - r.left, e.clientY - r.top);
      else setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  const panHandlers = {
    onPointerDown: (e: React.PointerEvent) => {
      if ((e.target as HTMLElement).closest("[data-card],button,a,input,textarea,video,[data-ui]")) return;
      drag.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = drag.current;
      if (d) setView((v) => ({ ...v, x: d.vx + e.clientX - d.x, y: d.vy + e.clientY - d.y }));
    },
    onPointerUp: () => {
      drag.current = null;
    },
  };

  return { view, setView, fit, zoomCenter, panHandlers };
}
