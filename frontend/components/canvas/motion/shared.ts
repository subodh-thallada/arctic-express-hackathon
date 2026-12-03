// One thing shown in several places, one after the other (a reference video on the shelf, then on the
// found card, then in the corner of the video tile): when it turns up somewhere new it starts from where
// it was last seen and travels there, so the eye follows one object instead of meeting a second copy.
export type Place = { left: number; top: number; width: number; height: number };
export type Travel = { x: number; y: number; scale: number };

const NEAR = 4; // px on screen; a nudge this small is a re-layout, not a journey

/** Where to start from, in the element's own units, to arrive at `now` from `prev`. `zoom` is how much the canvas is scaled on screen. */
export function travelFrom(prev: Place, now: Place, zoom: number): Travel | null {
  if (!prev.width || !prev.height || !now.width || !now.height || !zoom) return null;
  const dx = prev.left - now.left, dy = prev.top - now.top;
  if (Math.abs(dx) < NEAR && Math.abs(dy) < NEAR && Math.abs(prev.width - now.width) < NEAR) return null;
  return { x: dx / zoom, y: dy / zoom, scale: prev.width / now.width };
}

const seen = new Map<string, Place>();
const placeOf = (el: Element): Place => {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
};

/** Remember where `id` is now; call while it is on screen and as it leaves. */
export function sight(id: string, el: Element) {
  const p = placeOf(el);
  if (p.width) seen.set(id, p);
}

/** Play the journey of `id` into `el`, if it was seen somewhere else before. Transform only. */
export function arrive(id: string, el: HTMLElement) {
  const prev = seen.get(id);
  const now = placeOf(el);
  sight(id, el);
  if (!prev || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const t = travelFrom(prev, now, el.offsetWidth ? now.width / el.offsetWidth : 1);
  if (!t) return;
  el.animate(
    [{ transformOrigin: "0 0", transform: `translate(${t.x}px, ${t.y}px) scale(${t.scale})` }, { transformOrigin: "0 0", transform: "none" }],
    { duration: 450, easing: "cubic-bezier(0.77, 0, 0.175, 1)" },
  );
}
