// From the Many Minions fork's graphCamera.ts, only what their minimap reads. The map itself moves with the
// main canvas's own useView (196).
import type { GraphBox, GraphPoint } from "./graphGeometry";
export type Camera = GraphPoint & { scale: number };
export type Viewport = { width: number; height: number };
export function screenToWorld(p: GraphPoint, camera: Camera): GraphPoint {
  return { x: (p.x - camera.x) / camera.scale, y: (p.y - camera.y) / camera.scale };
}
export function viewportBox(camera: Camera, size: Viewport): GraphBox {
  return { ...screenToWorld({ x: 0, y: 0 }, camera), width: size.width / camera.scale, height: size.height / camera.scale };
}
