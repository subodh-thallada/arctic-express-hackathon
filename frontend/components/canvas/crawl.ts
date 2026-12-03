// The Keenable panel's fast stream during research: what a crawl looks like, line by line. SAMPLE: the pages,
// queries and counts are made up from the company's domain and its competitors (the team asked for a stand-in
// stream, 126); the insight rows in Intelligence stay the real replay at its calm pace.
export type CrawlLine = { id: number; at: number; method: "Search" | "Fetch"; target: string; result: string };

const PAGES = ["", "/pricing", "/docs", "/blog", "/changelog", "/about", "/customers", "/docs/api", "/blog/launch", "/careers"];
const PAGES2 = ["/changelog/usage-billing", "/blog/pricing-update", "/docs/webhooks", "/docs/checkout", "/pricing#faq", "/blog/agents"];
// Places people talk, each with a full-looking link (the ids are made up per line).
const PLACES: ((i: number, w: string) => string)[] = [
  (i) => `news.ycombinator.com/item?id=${41800000 + Math.floor(rnd(i, 20) * 99999)}`,
  (i) => `reddit.com/r/SaaS/comments/${Math.floor(rnd(i, 21) * 36 ** 6).toString(36)}`,
  (i) => `reddit.com/r/startups/comments/${Math.floor(rnd(i, 22) * 36 ** 6).toString(36)}`,
  (i) => `reddit.com/r/indiehackers/comments/${Math.floor(rnd(i, 23) * 36 ** 6).toString(36)}`,
  (_i, w) => `github.com/search?q=${encodeURIComponent(w).replace(/%20/g, "+")}`,
  (i) => `linkedin.com/posts/activity-${7270000000000000000 + Math.floor(rnd(i, 24) * 1e12)}`.slice(0, 44),
  (_i, w) => `producthunt.com/search?q=${encodeURIComponent(w).replace(/%20/g, "+")}`,
];

// A domain-ish name for a competitor ("Lemon Squeezy" -> "lemonsqueezy.com"), only for the sample stream.
const KNOWN: Record<string, string> = { exa: "exa.ai", tavily: "tavily.com", "brave search api": "brave.com", brave: "brave.com", parallel: "parallel.ai", "perplexity search api": "perplexity.ai" };
const domainOf = (name: string) => KNOWN[name.toLowerCase()] ?? (/\./.test(name) ? name : `${name.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`);

// A fixed pseudo-random number per line, so one run never repeats and the same index reads the same.
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function crawlPool(host: string, competitors: string[], topics: string[], n = 320): Omit<CrawlLine, "id" | "at">[] {
  const sites = [host, ...competitors.map(domainOf)];
  const words = topics.length ? topics : [host.split(".")[0]];
  const out: Omit<CrawlLine, "id" | "at">[] = [];
  const seen = new Set<string>();
  // Nothing repeats in a run: a line already made is skipped (bounded, in case the inputs are tiny).
  const push = out.push.bind(out);
  out.push = (...ls) => { for (const l of ls) { const k = `${l.method} ${l.target}`; if (!seen.has(k)) { seen.add(k); push(l); } } return out.length; };
  for (let i = 0; out.length < n && i < n * 20; i++) {
    const r = rnd(i, 1);
    if (r < 0.45) {
      const site = sites[Math.floor(rnd(i, 2) * sites.length)];
      const pages = [...PAGES, ...PAGES2];
      const day = 1 + Math.floor(rnd(i, 16) * 28), mon = 9 + Math.floor(rnd(i, 17) * 3);
      const gen = [`/changelog/2026-${mon}-${String(day).padStart(2, "0")}`, `/blog/${words[Math.floor(rnd(i, 18) * words.length)].replace(/\W+/g, "-")}-${day}`, `/docs/guides/${Math.floor(rnd(i, 19) * 900) + 100}`];
      const page = rnd(i, 3) < 0.5 ? pages[Math.floor(rnd(i, 3) * 2 * pages.length)] : gen[Math.floor(rnd(i, 20) * gen.length)];
      const res = rnd(i, 4) < 0.3 ? "reading" : `${1 + Math.floor(rnd(i, 5) * 6)} facts`;
      out.push({ method: "Fetch", target: `${site}${page}`, result: res });
    } else if (r < 0.7) {
      const place = PLACES[Math.floor(rnd(i, 6) * PLACES.length)](i, words[Math.floor(rnd(i, 13) * words.length)]);
      out.push({ method: "Fetch", target: place, result: /item|comments|posts/.test(place) ? `${2 + Math.floor(rnd(i, 7) * 300)} comments` : `${2 + Math.floor(rnd(i, 7) * 30)} results` });
    } else {
      const w = words[Math.floor(rnd(i, 8) * words.length)];
      const site = sites[Math.floor(rnd(i, 9) * sites.length)].split(".")[0];
      const q = rnd(i, 10) < 0.5 ? `search: ${w}` : `search: ${site} ${w}`;
      out.push({ method: "Search", target: q, result: `${3 + Math.floor(rnd(i, 11) * 40)} results` });
    }
  }
  return out;
}

// The pause before the next line: 45-90 ms, jittered, with a burst of 3-4 lines now and then; 600 ms when
// motion is reduced.
export const nextGap = (i: number, reduced: boolean) => (reduced ? 600 : rnd(i, 14) < 0.12 ? 0 : 45 + Math.round(rnd(i, 12) * 45));
// How many lines arrive at once: mostly one, now and then a burst.
export const burst = (i: number) => (rnd(i, 14) < 0.12 ? 3 + Math.round(rnd(i, 15)) : 1);
