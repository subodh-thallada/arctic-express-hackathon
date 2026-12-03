"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { MAP_MOTION_MS, motionProgress, zoomAt, type Camera } from "./graphCamera";
import type { GraphPoint } from "./graphGeometry";

/** DOM adapter only: frame-coalesced drag/pan and interruptible camera easing. */
export function useGraphInteraction(onSelect: (id: string | null) => void) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, scale: 1 });
  const cameraRef = useRef(camera);
  const [overrides, setOverrides] = useState<ReadonlyMap<string, GraphPoint>>(new Map());
  const animation = useRef(0), frame = useRef(0);
  const pending = useRef<(() => void) | null>(null);
  const held = useRef<{ id: string | null; start: GraphPoint; origin: GraphPoint; camera: Camera; moved: boolean; pans: boolean } | null>(null);
  const publish = useCallback((next: Camera) => { cameraRef.current = next; setCamera(next); }, []);
  const cancel = useCallback(() => { cancelAnimationFrame(animation.current); }, []);
  const moveCamera = useCallback((next: Camera, animate = true) => {
    cancel();
    if (!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { publish(next); return; }
    const initial = cameraRef.current, started = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / MAP_MOTION_MS), eased = motionProgress(t);
      publish({ x: initial.x + (next.x - initial.x) * eased, y: initial.y + (next.y - initial.y) * eased, scale: initial.scale + (next.scale - initial.scale) * eased });
      if (t < 1) animation.current = requestAnimationFrame(tick);
    };
    animation.current = requestAnimationFrame(tick);
  }, [cancel, publish]);
  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const measure = () => setSize({ width: host.clientWidth, height: host.clientHeight });
    const observer = new ResizeObserver(measure); observer.observe(host); measure();
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault(); cancel();
      const rect = host.getBoundingClientRect();
      publish(zoomAt(cameraRef.current, { x: event.clientX - rect.left, y: event.clientY - rect.top }, Math.exp(-Math.max(-120, Math.min(120, event.deltaY)) * 0.002)));
    };
    host.addEventListener("wheel", wheel, { passive: false });
    return () => { host.removeEventListener("wheel", wheel); cancel(); cancelAnimationFrame(frame.current); };
  }, [cancel, publish]);
  /** A press on `id` selects it on release; a drag moves it, or pans the camera when `pans` is set. */
  const begin = (event: ReactPointerEvent, id: string | null, origin: GraphPoint = { x: 0, y: 0 }, pans = false) => {
    if (event.button !== 0) return;
    event.stopPropagation(); cancel();
    held.current = { id, origin, start: { x: event.clientX, y: event.clientY }, camera: cameraRef.current, moved: false, pans };
    hostRef.current?.setPointerCapture(event.pointerId);
  };
  const flush = () => { cancelAnimationFrame(frame.current); frame.current = 0; pending.current?.(); pending.current = null; };
  const move = (event: ReactPointerEvent) => {
    const drag = held.current;
    if (!drag) return;
    const dx = event.clientX - drag.start.x, dy = event.clientY - drag.start.y;
    if (Math.hypot(dx, dy) > 3) drag.moved = true;
    if (!drag.moved) return;
    pending.current = () => {
      if (drag.id && !drag.pans) setOverrides((current) => new Map(current).set(drag.id!, { x: drag.origin.x + dx / drag.camera.scale, y: drag.origin.y + dy / drag.camera.scale }));
      else publish({ ...drag.camera, x: drag.camera.x + dx, y: drag.camera.y + dy });
    };
    if (!frame.current) frame.current = requestAnimationFrame(flush);
  };
  const end = () => {
    flush();
    const drag = held.current; held.current = null;
    if (drag && !drag.moved) onSelect(drag.id);
  };
  const abort = () => { held.current = null; pending.current = null; cancelAnimationFrame(frame.current); frame.current = 0; };
  return { hostRef, size, camera, overrides, moveCamera, begin, move, end, abort };
}
