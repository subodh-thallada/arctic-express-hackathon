import { describe, expect, it } from "vitest";
import { knowledgeMap, webBox } from "./knowledgeWeb";

const overlap = (a: ReturnType<typeof webBox>, b: ReturnType<typeof webBox>) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

describe("knowledgeMap", () => {
  it("keeps the map to about a dozen round nodes", () => {
    const round = knowledgeMap(false).nodes.filter((n) => n.label === "below");
    expect(round.length).toBeGreaterThanOrEqual(11);
    expect(round.length).toBeLessThanOrEqual(13);
  });
  it("lets no two nodes' boxes touch, names included", () => {
    for (const posted of [false, true]) {
      const boxes = knowledgeMap(posted).nodes.map((n) => ({ id: n.id, box: webBox(n) }));
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        expect(overlap(boxes[i]!.box, boxes[j]!.box), `${boxes[i]!.id} / ${boxes[j]!.id}`).toBe(false);
      }
    }
  });
  it("draws every line between real nodes and shows at most three rows per list", () => {
    const m = knowledgeMap(true), ids = new Set(m.nodes.map((n) => n.id));
    for (const l of m.links) expect(ids.has(l.from) && ids.has(l.to)).toBe(true);
    for (const d of m.dots) expect(m.links.some((l) => l.id === d)).toBe(true);
    for (const n of m.nodes) expect(n.members.length).toBeLessThanOrEqual(3);
  });
  it("fills in the run once it is posted: its video, its trend, its reference and one learning", () => {
    const before = knowledgeMap(false), after = knowledgeMap(true);
    expect(after.things).toBe(before.things + 4);
    expect(before.nodes.some((n) => n.id === "tiktok")).toBe(false);
    expect(after.shown.get("tiktok")?.detail).toBe("Reference · @pagolink");
    expect(after.shown.get("google:0")?.name).toBe("Google Custom Search API ends January 1 · 87");
    expect(after.shown.get("learnings")?.name).toBe("Learnings · 4");
    expect([before.runs, after.runs]).toEqual([4, 5]);
    expect(after.shown.get("videos:0")?.name).toBe("Google Custom Search API ends January 1 · video");
    expect(after.shown.get("videos")?.name).toBe("Videos · 5");
  });
});
