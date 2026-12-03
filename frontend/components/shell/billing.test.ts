import { afterEach, describe, expect, it, vi } from "vitest";
import type { LedgerItem } from "@/lib/api";
import { delta, isAutopilot, isTestStep, watch } from "./billing";

const item = (kind: LedgerItem["kind"], credits: number): LedgerItem => ({ id: "x", kind, title: "t", credits, at: "2026-12-03T10:00:00Z" });

describe("billing", () => {
  afterEach(() => vi.useRealTimers());
  it("knows the subscribed plan by the backend's name for it", () => {
    expect(isAutopilot("Autopilot plan")).toBe(true);
    expect(isAutopilot("Pay per yes")).toBe(false);
    expect(isAutopilot(undefined)).toBe(false);
  });
  it("shows a top-up as added, a yes as taken and a no as nothing", () => {
    expect(delta(item("topup", 5))).toBe("+5");
    expect(delta(item("accepted", -1))).toBe("−1");
    expect(delta(item("rejected", 0))).toBe("0");
  });
  it("tells the sample's test step from a real checkout address", () => {
    expect(isTestStep("#test-checkout")).toBe(true);
    expect(isTestStep("https://checkout.example/abc")).toBe(false);
  });
  it("reads again every three seconds for a minute, then stops", () => {
    vi.useFakeTimers();
    const read = vi.fn();
    watch(read);
    vi.advanceTimersByTime(9000);
    expect(read).toHaveBeenCalledTimes(3);
    vi.advanceTimersByTime(120000);
    expect(read).toHaveBeenCalledTimes(20);
  });
  it("stops when told to", () => {
    vi.useFakeTimers();
    const read = vi.fn();
    const stop = watch(read);
    vi.advanceTimersByTime(3000);
    stop();
    vi.advanceTimersByTime(30000);
    expect(read).toHaveBeenCalledTimes(1);
  });
});
