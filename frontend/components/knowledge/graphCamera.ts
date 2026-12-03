// Ported from the team's Many Minions fork (src/features/graph/graphCamera.ts), cut to what the Knowledge map
// uses: no scene, so no selection framing or hit testing. Zoom is held to 0.5x-2x (184).
import type { GraphBox, GraphPoint } from "./graphGeometry";
export type Camera = GraphPoint & { scale: number };
export type Viewport = { width: number; height: number };
export const MAP_MOTION_MS = 200;
export const MAP_MIN_SCALE = 0.5;
export const MAP_MAX_SCALE = 2;
export function screenToWorld(p: GraphPoint, camera: Camera): GraphPoint {
  return { x: (p.x - camera.x) / camera.scale, y: (p.y - camera.y) / camera.scale };
}
export function zoomAt(camera: Camera, anchor: GraphPoint, factor: number): Camera {
  const scale = Math.min(MAP_MAX_SCALE, Math.max(MAP_MIN_SCALE, camera.scale * factor)), world = screenToWorld(anchor, camera);
  return { scale, x: anchor.x - world.x * scale, y: anchor.y - world.y * scale };
}
/** Room the first view keeps at the frame's sides and top, clear of the minimap and the zoom pill (187). */
const OPEN_SIDE = 40;
const OPEN_TOP = 40;
const OPEN_BOTTOM = 130;
/**
 * The first view: the whole web, centred, as large as fits (never past 1.2x), so the same map holds from a
 * 1100 to a 1700 px window. Below the 0.5x floor it would be unreadable, so it stops there.
 */
export function openingCamera(bounds: GraphBox, viewport: Viewport): Camera {
  const across = (viewport.width - OPEN_SIDE * 2) / bounds.width, down = (viewport.height - OPEN_TOP - OPEN_BOTTOM) / bounds.height;
  const scale = Math.max(MAP_MIN_SCALE, Math.min(1.2, across, down));
  return { scale, x: viewport.width / 2 - (bounds.x + bounds.width / 2) * scale, y: OPEN_TOP + (viewport.height - OPEN_TOP - OPEN_BOTTOM) / 2 - (bounds.y + bounds.height / 2) * scale };
}
export function viewportBox(camera: Camera, size: Viewport): GraphBox {
  return { ...screenToWorld({ x: 0, y: 0 }, camera), width: size.width / camera.scale, height: size.height / camera.scale };
}
/** Match the existing inspect-arrive timing exactly by solving Bezier x(t) for elapsed time. */
export function motionProgress(progress: number): number {
  const bezier = (t: number, a: number, b: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
  let low = 0, high = 1;
  for (let i = 0; i < 18; i++) { const t = (low + high) / 2; if (bezier(t, 0.22, 0.2) < progress) low = t; else high = t; }
  return progress <= 0 ? 0 : progress >= 1 ? 1 : bezier((low + high) / 2, 0.78, 1);
}
