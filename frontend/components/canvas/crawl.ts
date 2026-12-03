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
const domainOf = (name: string) => (/\./.test(name) ? name : `${name.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`);

// A fixed pseudo-random number per line, so one run never repeats and the same index reads the same.
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function crawlPool(host: string, competitors: string[], topics: string[], n = 90): Omit<CrawlLine, "id" | "at">[] {
  const sites = [host, ...competitors.map(domainOf)];
  const words = topics.length ? topics : [host.split(".")[0]];
  const out: Omit<CrawlLine, "id" | "at">[] = [];
  for (let i = 0; out.length < n; i++) {
    const r = rnd(i, 1);
    if (r < 0.45) {
      const site = sites[Math.floor(rnd(i, 2) * sites.length)];
      const pages = [...PAGES, ...PAGES2];
      const page = pages[Math.floor(rnd(i, 3) * pages.length)];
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

// The pause before the next line: 120-220 ms, jittered; 600 ms when motion is reduced.
export const nextGap = (i: number, reduced: boolean) => (reduced ? 600 : 120 + Math.round(rnd(i, 12) * 100));
