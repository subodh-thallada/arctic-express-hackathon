import { describe, expect, it } from "vitest";
import { landing } from "./route";

describe("landing", () => {
  it("opens the Subscription page after a checkout", () => {
    expect(landing("?view=subscription&checkout=done")).toEqual({ view: "subscription", paid: true });
  });
  it("ignores a view it does not know", () => {
    expect(landing("?view=admin")).toEqual({ view: null, paid: false });
  });
  it("is the canvas when nothing is asked", () => {
    expect(landing("")).toEqual({ view: null, paid: false });
  });
});
