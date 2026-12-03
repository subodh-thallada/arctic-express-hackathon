import { beforeEach, describe, expect, it } from "vitest";
import { notchState, type NotchState } from "./notch";
import { enqueue, readState, reset, sync } from "./notch-store";

const s = (phase: NotchState["phase"], headline: string = phase): NotchState => ({ ...notchState(null, 0), phase, headline });

describe("notch store", () => {
  beforeEach(() => reset());
  it("follows the canvas that most recently started a company, not an idle tab beside it", () => {
    sync(s("research"), { id: "a", since: 100 }, 1000);
    sync(s("idle"), { id: "b", since: 0 }, 1100);
    expect(readState(1200).phase).toBe("research");
    sync(s("research", "newer"), { id: "b", since: 200 }, 1300);
    expect(readState(1400).headline).toBe("newer");
  });
  it("forgets a canvas that stopped reporting", () => {
    sync(s("research"), { id: "a", since: 100 }, 1000);
    sync(s("idle"), { id: "b", since: 0 }, 7000);
    expect(readState(7100).phase).toBe("idle");
  });
  it("hands commands only to the canvas the notch follows", () => {
    sync(s("ready"), { id: "a", since: 100 }, 1000);
    sync(s("idle"), { id: "b", since: 0 }, 1000);
    enqueue({ kind: "approve", videoId: "p" });
    expect(sync(s("idle"), { id: "b", since: 0 }, 1100)).toEqual([]);
    expect(sync(s("ready"), { id: "a", since: 100 }, 1100)).toEqual([{ kind: "approve", videoId: "p" }]);
  });
  it("moves seq only when what the notch shows changed", () => {
    sync(s("research"), { id: "a", since: 100 }, 1000);
    const n = readState(1000).seq;
    sync(s("research"), { id: "a", since: 100 }, 2000);
    expect(readState(2000).seq).toBe(n);
    sync(s("watching"), { id: "a", since: 100 }, 3000);
    expect(readState(3000).seq).toBe(n + 1);
  });
});
