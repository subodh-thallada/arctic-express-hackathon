// Adapted from the team's earlier project many-minions (owner's permission).
import { describe, expect, it } from "vitest";
import { AGENTS, AGENT_FIGURES, AGENT_LOOKS, CHARACTERS, FOOT, VIEW_BOX, figureOf } from "./toyGeometry";

describe("the characters", () => {
  it("gives every face its brows above the eyes and its mouth below them, touching neither, mirrored or not", () => {
    for (const character of CHARACTERS) {
      for (const mirrored of [false, true]) {
        const { eyes, face } = figureOf(character, mirrored);
        const label = `${character}${mirrored ? " mirrored" : ""}`;
        const clearance = (eye: (typeof eyes)[number], { x1, x2, y1, y2 }: (typeof face)["mouth"]) => {
          const t = Math.max(0, Math.min(1, ((eye.x - x1) * (x2 - x1) + (eye.y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)));
          return Math.hypot(eye.x - (x1 + t * (x2 - x1)), eye.y - (y1 + t * (y2 - y1))) - Math.max(eye.rx, eye.ry);
        };
        for (const stroke of [...face.brows, face.mouth]) {
          for (const eye of eyes) {
            expect(clearance(eye, stroke), `${label}: a stroke touches an eye`).toBeGreaterThan(face.ink / 2);
          }
        }
        face.brows.forEach((brow, index) => {
          expect(Math.max(brow.y1, brow.y2), `${label}: brow ${String(index)} is not above its eye`).toBeLessThan(eyes[index].y);
        });
        expect(Math.min(face.mouth.y1, face.mouth.y2)).toBeGreaterThan(Math.max(...eyes.map((eye) => eye.y)));
        expect(face.brows[0].x2, `${label}: the brows cross`).toBeLessThan(face.brows[1].x1);
        expect(eyes[0].x, `${label}: eyes out of order`).toBeLessThan(eyes[1].x);
      }
    }
  });

  it("mirrors the outline about the centre without changing its size", () => {
    const plain = figureOf("crown");
    const mirrored = figureOf("crown", true);
    expect(mirrored.bounds.minY).toBe(plain.bounds.minY);
    expect(mirrored.bounds.maxX - mirrored.bounds.minX).toBeCloseTo(plain.bounds.maxX - plain.bounds.minX, 1);
    expect(mirrored.body).not.toBe(plain.body);
    /* Scallops keep the sweep flag that bulges them outward only if the outline still runs clockwise. */
    expect(mirrored.body.match(/A/gu)?.length).toBe(plain.body.match(/A/gu)?.length);
  });

  it("writes only finite numbers into every path", () => {
    for (const agent of AGENTS) {
      const { body, facet } = AGENT_FIGURES[agent];
      for (const d of [body, facet?.d ?? ""]) {
        expect(d, agent).not.toMatch(/NaN|Infinity/u);
      }
    }
  });
});

describe("the agents", () => {
  it("dresses the five so no two look the same", () => {
    const looks = AGENTS.map((agent) => {
      const { character, colour, mirrored } = AGENT_LOOKS[agent];
      return `${character}:${colour}:${String(mirrored)}`;
    });
    expect(new Set(looks).size).toBe(5);
    expect(new Set(AGENTS.map((agent) => AGENT_LOOKS[agent].colour)).size).toBe(5);
  });

  it("fits every agent, its floor shadow and a bob of headroom inside the shared square", () => {
    const [left, top, width, height] = VIEW_BOX.split(" ").map(Number);
    expect(width).toBe(height);
    for (const agent of AGENTS) {
      const { bounds, footprint } = AGENT_FIGURES[agent];
      expect(bounds.minX, agent).toBeGreaterThanOrEqual(left);
      expect(bounds.maxX, agent).toBeLessThanOrEqual(left + width);
      expect(bounds.minY - 4, agent).toBeGreaterThanOrEqual(top);
      expect(footprint.cx - footprint.rx, agent).toBeGreaterThanOrEqual(left);
      expect(footprint.cx + footprint.rx, agent).toBeLessThanOrEqual(left + width);
      expect(FOOT + 3.5, agent).toBeLessThanOrEqual(top + height);
    }
  });
});
