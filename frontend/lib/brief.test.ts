import { describe, expect, it } from "vitest";
import { brief } from "./brief";

describe("brief", () => {
  it("keeps a short labelled insight as it is", () => {
    expect(brief("Competitors: Exa, Tavily, Brave")).toBe("Competitors: Exa, Tavily, Brave");
    expect(brief("Team: SF, $26M seed (Accel)")).toBe("Team: SF, $26M seed (Accel)");
  });
  it("keeps the label and at most five words of its first clause", () => {
    expect(brief("Sells: an independent web search index built for AI agents: Search, Fetch")).toBe("Sells: an independent web search index");
    expect(brief("Voice: technical and plain. Short sentences, code before claims.")).toBe("Voice: technical and plain");
  });
  it("cuts an unlabelled sentence to its first clause, at most 40 characters on a word boundary", () => {
    const out = brief("Sells merchant of record for SaaS and AI products: payments, tax, invoices, refunds and payouts");
    expect(out).toBe("Sells merchant of record for SaaS and AI");
    expect(out.length).toBeLessThanOrEqual(40);
  });
  it("never returns more than 40 characters", () => {
    expect(brief("Audience: supercalifragilisticexpialidocious developers everywhere").length).toBeLessThanOrEqual(40);
  });
  it("takes a longer label, a name or a hyphenated topic", () => {
    expect(brief("Jensen Huang keynote: 5 sources today")).toBe("Jensen Huang keynote: 5 sources today");
    expect(brief("Meeting-bot fatigue: 6 new posts today")).toBe("Meeting-bot fatigue: 6 new posts today");
  });
  it("drops a trailing full stop", () => expect(brief("Voice: plain, dry.")).toBe("Voice: plain, dry"));
});
