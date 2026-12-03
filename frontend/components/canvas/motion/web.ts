// The few shapes the copied many-minions motion needs from its own graph modules (knowledgeWeb,
// graphCamera, graphGeometry), cut down to what the Kairos canvas has: items with a laid-out home and
// the links between them.
export type GraphPoint = { x: number; y: number };
export type Camera = GraphPoint & { scale: number };
export type WebNode = Readonly<{ id: string; x: number; y: number }>;
export type WebLink = Readonly<{ from: string; to: string }>;
export type KnowledgeWeb = Readonly<{ nodes: readonly WebNode[]; links: readonly WebLink[] }>;

export function screenToWorld(p: GraphPoint, camera: Camera): GraphPoint {
  return { x: (p.x - camera.x) / camera.scale, y: (p.y - camera.y) / camera.scale };
}
