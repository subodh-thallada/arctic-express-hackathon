import { describe, expect, it } from "vitest";
import { dotShift, nextSwungId, wakeDrop, WAKE_FULL_SPEED, WAKE_MS, WAKE_SPACING, WAKE_SPEED, WAVE_MS, WAVE_PUSH, WAVE_SPEED } from "./DotField.client";

const press = { x: 0, y: 0, start: 0 };
const wake = (strength: number) => ({ x: 0, y: 0, start: 0, wake: strength });

describe("the dot field's answer to a press", () => {
  it("leaves a dot no ring is touching exactly where it was", () => {
    expect(dotShift(400, 400, 100, [])).toEqual({ dx: 0, dy: 0 });
  });

  it("nudges the dots on the ring outward by a couple of pixels at most", () => {
    const t = 400, crest = t * WAVE_SPEED;
    const onCrest = dotShift(crest, 0, t, [press]);
    expect(onCrest.dx).toBeGreaterThan(0);
    expect(onCrest.dx).toBeLessThanOrEqual(WAVE_PUSH);
    expect(WAVE_PUSH).toBeLessThanOrEqual(3);
    expect(onCrest.dy).toBeCloseTo(0, 6);
    // Well inside the ring, the dots have already settled back.
    expect(dotShift(crest - 150, 0, t, [press]).dx).toBe(0);
  });

  it("is gone once the ring has lived out its time", () => {
    const t = WAVE_MS + 1;
    expect(dotShift(t * WAVE_SPEED, 0, t, [press]).dx).toBe(0);
  });
});

describe("the wake a swung node leaves behind it", () => {
  it("nudges dots by no more than the press ring's own cap", () => {
    const t = 300, crest = t * WAKE_SPEED;
    const onCrest = dotShift(crest, 0, t, [wake(1)]);
    expect(onCrest.dx).toBeGreaterThan(0);
    expect(onCrest.dx).toBeLessThanOrEqual(WAVE_PUSH);
  });

  it("keeps many overlapping wake and press ripples at the same spot within the same cap", () => {
    const t = 200;
    const ripples = Array.from({ length: 40 }, (_, i) => i % 2 === 0 ? { ...press, start: -i } : wake(1));
    const { dx, dy } = dotShift(t * WAVE_SPEED, 0, t, ripples);
    expect(Math.hypot(dx, dy)).toBeLessThanOrEqual(WAVE_PUSH + 1e-9);
  });

  it("is gone after its own, shorter lifetime while a press born at the same moment still moves dots", () => {
    const t = WAKE_MS + 1;
    const ripples = [press, wake(1)];
    expect(dotShift(t * WAKE_SPEED, 0, t, ripples).dx).toBe(0);
    expect(dotShift(t * WAVE_SPEED, 0, t, ripples).dx).toBeGreaterThan(0);
  });
});

describe("wakeDrop: when a swing leaves a trace", () => {
  it("only records the point on the first call", () => {
    const result = wakeDrop(null, { x: 10, y: 20 }, 0);
    expect(result.drop).toBe(false);
    expect(result.strength).toBe(0);
    expect(result.next).toEqual({ x: 10, y: 20, t: 0 });
  });

  it("does not drop before the point has travelled the minimum spacing", () => {
    const last = { x: 0, y: 0, t: 0 };
    const result = wakeDrop(last, { x: WAKE_SPACING - 1, y: 0 }, 10);
    expect(result.drop).toBe(false);
    expect(result.next).toBe(last);
  });

  it("drops once the spacing is crossed, and is silent for a slow drag", () => {
    const last = { x: 0, y: 0, t: 0 };
    const result = wakeDrop(last, { x: WAKE_SPACING, y: 0 }, 1000);
    expect(result.drop).toBe(true);
    expect(result.strength).toBe(0);
  });

  it("gives a faster drag more strength, capped at 1", () => {
    const last = { x: 0, y: 0, t: 0 };
    const slow = wakeDrop(last, { x: WAKE_SPACING, y: 0 }, WAKE_SPACING / 0.2);
    const fast = wakeDrop(last, { x: WAKE_SPACING, y: 0 }, WAKE_SPACING / WAKE_FULL_SPEED);
    const faster = wakeDrop(last, { x: WAKE_SPACING, y: 0 }, WAKE_SPACING / (WAKE_FULL_SPEED * 4));
    expect(fast.strength).toBeGreaterThan(slow.strength);
    expect(faster.strength).toBe(1);
  });

  it("scales the distance by `scale`, so the same screen-equivalent spacing is reached sooner in world units when zoomed in", () => {
    const last = { x: 0, y: 0, t: 0 };
    // Half the world distance, but twice the scale, is the same screen distance as the unscaled case above.
    const result = wakeDrop(last, { x: WAKE_SPACING / 2, y: 0 }, 1000, 2);
    expect(result.drop).toBe(true);
  });

  it("never drops for a camera-only change: zero world movement stays zero distance at any scale", () => {
    const last = { x: 100, y: 100, t: 0 };
    const stillAtZoomedIn = wakeDrop(last, { x: 100, y: 100 }, 1000, 50);
    const stillAtZoomedOut = wakeDrop(last, { x: 100, y: 100 }, 1000, 0.02);
    expect(stillAtZoomedIn.drop).toBe(false);
    expect(stillAtZoomedOut.drop).toBe(false);
  });
});

describe("dotShift's cheap squared-distance reject", () => {
  /** The pre-optimisation reject, kept only here: `Math.abs(d - r) > band * 3` on the real (sqrt'd) distance. */
  function reference(x: number, y: number, now: number, ripples: readonly { x: number; y: number; start: number; wake?: number }[]) {
    let dx = 0, dy = 0;
    for (const ripple of ripples) {
      const wake = ripple.wake;
      const ms = wake === undefined ? WAVE_MS : WAKE_MS;
      const t = now - ripple.start;
      if (t < 0 || t > ms) continue;
      const speed = wake === undefined ? WAVE_SPEED : WAKE_SPEED;
      const band = wake === undefined ? 40 : 24; // WAVE_BAND / WAKE_BAND, neither exported
      const ox = x - ripple.x, oy = y - ripple.y, d = Math.hypot(ox, oy) || 1;
      if (Math.abs(d - t * speed) > band * 3) continue;
      const fade = 1 - t / ms;
      const k = Math.exp(-(((d - t * speed) / band) ** 2)) * fade;
      if (k < 0.04) continue;
      const push = wake === undefined ? WAVE_PUSH : WAVE_PUSH * (wake ?? 0);
      dx += (ox / d) * push * k; dy += (oy / d) * push * k;
    }
    return { dx, dy };
  }

  it("gives the same shift as the un-optimised, sqrt-first reject across dots inside, outside, and straddling the band", () => {
    const t = 300;
    const ripples = [press, wake(0.7)];
    // A spread of radii from the ripple's centre out past both wake and press bands, including the
    // exact old boundary (band * 3) on each side.
    for (const x of [0, 20, 60, 90, 100, 119, 120, 121, 150, 200, 239, 240, 241, 300, 360, 361, 500]) {
      const got = dotShift(x, 0, t, ripples);
      const want = reference(x, 0, t, ripples);
      expect(got.dx).toBeCloseTo(want.dx, 9);
      expect(got.dy).toBeCloseTo(want.dy, 9);
    }
  });
});

describe("nextSwungId: which node the wake tracks", () => {
  it("starts tracking whoever is held", () => {
    expect(nextSwungId(null, "a", true)).toBe("a");
  });

  it("keeps tracking the same node through its spring-back, once nothing is held", () => {
    expect(nextSwungId("a", null, true)).toBe("a");
  });

  it("stops tracking once the node's offset is gone (it has settled home)", () => {
    expect(nextSwungId("a", null, false)).toBe(null);
  });

  it("hands off to a newly held node even mid spring-back of the last one", () => {
    expect(nextSwungId("a", "b", true)).toBe("b");
  });

  it("never starts tracking from a camera change alone: with nothing held and nothing previously tracked, there is nothing to track", () => {
    expect(nextSwungId(null, null, false)).toBe(null);
  });
});
