import { describe, expect, it } from "vitest";
import { workspaceFor } from "./workspace";

const list = [
  { id: "brand_a", name: "Cal.com", url: "https://cal.com" },
  { id: "brand_b", name: "Keenable", url: "https://keenable.ai" },
];

describe("workspaceFor", () => {
  it("finds the backend workspace for the site typed, however it is written", () => {
    expect(workspaceFor(list, "keenable.ai")?.id).toBe("brand_b");
    expect(workspaceFor(list, "https://www.keenable.ai/pricing")?.id).toBe("brand_b");
    expect(workspaceFor(list, "KEENABLE.AI")?.id).toBe("brand_b");
  });
  it("finds nothing for a site the backend does not have, or no site", () => {
    expect(workspaceFor(list, "example.com")).toBeNull();
    expect(workspaceFor(list, "")).toBeNull();
    expect(workspaceFor(list, "ai")).toBeNull();
  });
});
