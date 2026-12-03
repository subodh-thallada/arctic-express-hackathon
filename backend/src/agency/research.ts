/**
 * The research a new company gets on the canvas (frontend/README.md "Keenable events"): three lanes (the site, its
 * competitors, its audience), two Keenable calls at a time. Each call is a working row (research_fetch or
 * research_search) until its finding lands on the Intelligence stack.
 */
import { emit } from "../activity";
import * as keenable from "../integrations/keenable";
import { store } from "../store";
import type { Brand, Finding } from "../types";
import { hostOf, mapLimit, newId, now, truncate } from "../util";

interface Call {
  lane: Finding["lane"];
  method: "Search" | "Fetch";
  note: string;
  mark: Finding["mark"];
  run: () => Promise<{ text: string; result: string; fresh: string; sourceUrl?: string } | null>;
}

function age(iso?: string): string {
  if (!iso) return "today";
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  return days <= 0 ? "today" : `${days}d`;
}

const firstLine = (s: string) => truncate(s.replace(/\s+/g, " ").trim(), 220);

export function researchCalls(brand: Brand): Call[] {
  const origin = new URL(brand.website).origin;
  const host = hostOf(brand.website);
  const fetchInsight = (url: string, prompt: string) => async () => {
    const [page] = await keenable.fetchPages([url], { prompt, maxAgeHours: 24 });
    if (!page?.content || page.error) return null;
    return { text: firstLine(page.content), result: `${hostOf(url)}${new URL(url).pathname === "/" ? "" : new URL(url).pathname}: read`, fresh: "today", sourceUrl: url };
  };
  const searchInsight = (q: string, site: string | undefined, summarize: (rs: keenable.SearchResult[]) => string, label: string) => async () => {
    const rs = await keenable.search(q, { maxResults: 8, site, publishedAfter: site ? "30d" : undefined, snippetMaxLength: 300 });
    if (!rs.length) return { text: `${label}: nothing in the last 30 days`, result: `${label}: 0 results`, fresh: "today" };
    const newest = rs.map((r) => r.publishedAt).filter(Boolean).sort().pop();
    return { text: summarize(rs), result: `${label}: ${rs.length} results`, fresh: age(newest), sourceUrl: rs[0].url };
  };
  return [
    {
      lane: "site", method: "Fetch", note: brand.website, mark: "globe",
      run: fetchInsight(brand.website, "In one sentence of at most 20 words: what this company sells and to whom."),
    },
    {
      lane: "competitors", method: "Search", note: `${brand.name} alternatives`, mark: "globe",
      run: searchInsight(`${brand.name} alternatives competitors`, undefined, (rs) => `Compared with ${[...new Set(rs.map((r) => hostOf(r.url)))].filter((h) => h !== host).slice(0, 3).join(", ")}`, "alternatives"),
    },
    {
      lane: "site", method: "Fetch", note: `${origin}/pricing`, mark: "globe",
      run: fetchInsight(`${origin}/pricing`, "In one sentence of at most 20 words: the plans and prices this page lists."),
    },
    {
      lane: "audience", method: "Search", note: `${brand.name} on Reddit`, mark: "reddit",
      run: searchInsight(brand.name, "reddit.com", (rs) => `Reddit talks about it: "${truncate(rs[0].title, 70)}"`, "reddit.com"),
    },
    {
      lane: "audience", method: "Search", note: `${brand.name} on Hacker News`, mark: "hackernews",
      run: searchInsight(brand.name, "news.ycombinator.com", (rs) => `Hacker News: "${truncate(rs[0].title, 70)}"`, "news.ycombinator.com"),
    },
  ];
}

/** Run the research once per company; every step reaches the canvas as a Keenable event. */
export async function research(brand: Brand): Promise<Finding[]> {
  if (await store().findings.findOne({ brandId: brand.id })) return store().findings.find({ brandId: brand.id });
  const found: Finding[] = [];
  await mapLimit(researchCalls(brand), 2, async (c) => {
    const findingId = newId("fnd");
    await emit(c.method === "Fetch" ? "keenable.research_fetch" : "keenable.research_search", c.note, {
      brandId: brand.id, agent: "Keenable", kind: c.method === "Fetch" ? "research_fetch" : "research_search",
      action: c.method === "Fetch" ? `Reading ${hostOf(c.note) || c.note}` : `Searching ${c.note}`, method: c.method, findingId,
      sourceUrl: c.method === "Fetch" ? c.note : undefined, from: "site",
    });
    const out = await c.run().catch(() => null);
    if (!out) {
      await emit("keenable.finding", `${c.note}: nothing to read`, {
        brandId: brand.id, agent: "Keenable", kind: "finding", action: "Nothing found", method: c.method, findingId, result: `${hostOf(c.note) || c.note}: no page`, from: "site",
      });
      return;
    }
    const f: Finding = { id: findingId, brandId: brand.id, lane: c.lane, text: out.text, mark: c.mark, fresh: out.fresh, from: "site", at: now() };
    await store().findings.insert(f);
    found.push(f);
    await emit("keenable.finding", out.text, {
      brandId: brand.id, agent: "Keenable", kind: "finding", action: "Found", method: c.method, findingId, result: out.result, sourceUrl: out.sourceUrl, from: "site",
    });
  });
  return found;
}
