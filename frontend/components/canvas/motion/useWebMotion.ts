"use client";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { screenToWorld, type Camera, type GraphPoint, type KnowledgeWeb } from "./web";
import { REST, webMotionSettled, webMotionStep, type WebMotionState } from "./webMotion";

/** How far a press on a node travels, in screen pixels, before it is a drag rather than a click. */
export const DRAG_START = 4;
/** Below this speed, in px/s, a node has come to rest where it was going. */
const STILL = 0.1;

/** Whether a press that went down at `start` and is now at `at` has become a drag. */
export function dragStarted(start: GraphPoint, at: GraphPoint): boolean {
  return Math.hypot(at.x - start.x, at.y - start.y) > DRAG_START;
}

/** Where the held node is drawn: its home, moved by as far as the pointer has moved in the world. */
export function heldAt(home: GraphPoint, start: GraphPoint, at: GraphPoint, camera: Camera): GraphPoint {
  const from = screenToWorld(start, camera), to = screenToWorld(at, camera);
  return { x: home.x + to.x - from.x, y: home.y + to.y - from.y };
}

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Press = { id: string; start: GraphPoint; home: GraphPoint; dragging: boolean };

/**
 * DOM adapter for the web's motion (webMotion.ts): a node pressed and moved is carried by the
 * pointer while its neighbours follow on springs, and on release everything springs home. The
 * frame loop runs only while something is still moving. With reduced motion the held node still
 * follows the pointer, but nothing else moves and a release puts it straight back.
 */
export function useWebMotion({ web, camera, hover, hostRef, onPress, onDrop }: {
  web: KnowledgeWeb; camera: Camera; hover: string | null;
  hostRef: RefObject<HTMLElement | null>;
  /** A press on a node that did not move: what a click on it means. */
  onPress: (id: string) => void;
  /** Kairos: a drag let go at `at` (world, the node's home corner); the caller may give the node a new home there. */
  onDrop?: (id: string, at: GraphPoint) => void;
}) {
  const [state, setState] = useState<WebMotionState>(REST);
  const [holding, setHolding] = useState<string | null>(null);
  // The node under a press. Capturing the pointer takes the hover off it, so this keeps it pointed at.
  const [pressed, setPressed] = useState<string | null>(null);
  const stateRef = useRef(state), press = useRef<Press | null>(null);
  const held = useRef<{ id: string; x: number; y: number } | null>(null);
  const inputs = useRef({ web, hover, camera });
  const frame = useRef(0), last = useRef(0);
  const publish = useCallback((next: WebMotionState) => { stateRef.current = next; setState(next); }, []);
  useEffect(() => {
    // Kairos: on the canvas a node's home can move (dropped somewhere new, or pushed down by an item
    // added above it). It keeps being drawn where it was and springs to the new home, so nothing jumps.
    const before = new Map(inputs.current.web.nodes.map((node) => [node.id, node]));
    const carried = new Map(stateRef.current.offsets);
    let changed = false;
    if (!reduced()) {
      for (const node of web.nodes) {
        const was = before.get(node.id);
        if (!was || (was.x === node.x && was.y === node.y)) continue;
        const o = carried.get(node.id) ?? { x: 0, y: 0, vx: 0, vy: 0 };
        carried.set(node.id, { ...o, x: o.x + was.x - node.x, y: o.y + was.y - node.y });
        changed = true;
      }
    }
    inputs.current = { web, hover, camera };
    if (changed) publish({ offsets: carried });
  }, [web, hover, camera, publish]);
  /** Starts the loop if it is not already running; it stops itself once the web is at rest. */
  const wake = useCallback(() => {
    if (reduced()) {
      // Only the held node moves, and it goes exactly where the pointer puts it.
      const at = held.current, home = at ? inputs.current.web.nodes.find((node) => node.id === at.id) : undefined;
      publish(at && home ? { offsets: new Map([[at.id, { x: at.x - home.x, y: at.y - home.y, vx: 0, vy: 0 }]]) } : REST);
      return;
    }
    if (frame.current) return;
    const tick = (now: number) => {
      const dt = (now - (last.current || now - 16)) / 1000;
      last.current = now;
      const next = webMotionStep(stateRef.current, { web: inputs.current.web, held: held.current, hover: inputs.current.hover, dt });
      publish(next);
      // Home, or leaning toward the node pointed at and not moving: either way nothing will change until an input does.
      const still = held.current === null && [...next.offsets.values()].every((o) => Math.hypot(o.vx, o.vy) < STILL);
      frame.current = still || webMotionSettled(next, held.current) ? 0 : requestAnimationFrame(tick);
    };
    last.current = 0;
    frame.current = requestAnimationFrame(tick);
  }, [publish]);
  useEffect(() => { wake(); }, [hover, web, wake]);
  // Clears the handle too, so a remount (Strict Mode runs effects twice) does not take a cancelled loop for a running one.
  useEffect(() => () => { cancelAnimationFrame(frame.current); frame.current = 0; }, []);

  const local = (event: ReactPointerEvent): GraphPoint => {
    const rect = hostRef.current?.getBoundingClientRect();
    return { x: event.clientX - (rect?.left ?? 0), y: event.clientY - (rect?.top ?? 0) };
  };
  /** A press on a node: it is a click until it moves, then a drag of that node, never a pan. */
  const hold = (event: ReactPointerEvent, id: string) => {
    if (event.button !== 0) return;
    const node = web.nodes.find((each) => each.id === id);
    if (!node) return;
    event.stopPropagation();
    press.current = { id, start: local(event), home: { x: node.x, y: node.y }, dragging: false };
    setPressed(id);
    hostRef.current?.setPointerCapture(event.pointerId);
  };
  /** True when the move belonged to a press on a node. */
  const move = (event: ReactPointerEvent): boolean => {
    const at = press.current;
    if (!at) return false;
    const point = local(event);
    if (!at.dragging && !dragStarted(at.start, point)) return true;
    if (!at.dragging) { at.dragging = true; setHolding(at.id); }
    held.current = { id: at.id, ...heldAt(at.home, at.start, point, inputs.current.camera) };
    wake();
    return true;
  };
  const letGo = () => {
    press.current = null;
    held.current = null;
    setHolding(null);
    setPressed(null);
    wake();
  };
  /** True when the release ended a press on a node; one that never moved is a click on it. */
  const release = (): boolean => {
    const at = press.current;
    if (!at) return false;
    const where = held.current;
    letGo();
    if (!at.dragging) onPress(at.id);
    else if (where && onDrop) onDrop(at.id, { x: where.x, y: where.y });
    return true;
  };
  /** The press was taken away (the pointer was cancelled or lost): the node goes home, nothing is chosen. */
  const cancel = () => { if (press.current) letGo(); };
  return { state, holding, pressed, hold, move, release, cancel };
}
