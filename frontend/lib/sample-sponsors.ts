// SAMPLE workspaces for the sponsor demo. Company facts come from notes/sponsors/*.md with their own page linked; trend sources are real pages checked on 2026-12-03 unless marked sample.
import type { SampleWorkspace } from "./sample-types";

export const CREEM_WS: SampleWorkspace = {
  id: "creem",
  company: {
    url: "https://www.creem.io",
    name: "CREEM",
    sells:
      "Merchant of record for SaaS and AI products: payments, tax, invoices, refunds and payouts, with credit wallets, usage meters and subscriptions built in.",
    audience: "SaaS and AI startups that sell software online and want billing that fits usage and credits.",
    tone: "Developer-direct, short sentences, plain numbers over adjectives.",
    team: "Payments team based in Tallinn; raised a EUR 5M seed in September 2026.",
    competitors: ["Paddle", "Lemon Squeezy", "Polar", "Stripe Managed Payments"],
  },
  research: {
    // The final demo content (firstmate round6/display-content.md, section 2); SAMPLE, not checked facts.
    // The voice file is a stand-in: notes/tracks/creem.md says nothing about CREEM's voice.
    file: { name: "brand-voice.md", insight: { id: "f-voice", text: "Your voice: Plain, technical", mark: "file", fresh: "file" } },
    steps: [
      { lane: "site", method: "Search", what: "site:{site}", result: "site:{site}: 14 results" },
      { lane: "competitors", method: "Search", what: "\u201cmerchant of record alternatives\u201d", result: "\u201cmerchant of record alternatives\u201d: 9 results" },
      { lane: "audience", method: "Fetch", what: "news.ycombinator.com", result: "news.ycombinator.com: 30 stories", finding: { id: "f-agentspay", text: "Talked about now: How agents pay", mark: "hackernews", fresh: "today" } },
      { lane: "site", method: "Fetch", what: "docs.creem.io, marketplace", result: "docs.creem.io, marketplace: 4 facts" },
      { lane: "competitors", method: "Fetch", what: "polar.sh/docs/changelog", result: "polar.sh/docs/changelog: 2 new entries", finding: { id: "f-polar", text: "Competitors: Polar, Paddle, Lemon Squeezy", mark: "globe", fresh: "2d" } },
      { lane: "audience", method: "Search", what: "\u201chow do agents pay\u201d", result: "\u201chow do agents pay\u201d: 12 results", finding: { id: "f-checkout", text: "What you sell: Payments for software", mark: "hackernews", fresh: "today" } },
      { lane: "site", method: "Fetch", what: "docs.creem.io, sandbox", result: "docs.creem.io, sandbox: 3 facts" },
      { lane: "competitors", method: "Fetch", what: "Paddle's blog", result: "Paddle's blog: 3 posts" },
      { lane: "audience", method: "Fetch", what: "reddit.com/r/SaaS", result: "reddit.com/r/SaaS: 25 threads", finding: { id: "f-keynote", text: "Audience: Indie SaaS founders", mark: "globe", fresh: "today" } },
    ],
    monitors: [
      { id: "m-polar", label: "polar.sh changelog", kind: "site", target: "https://polar.sh/docs/changelog/recent", from: "f-polar", method: "Monitor" },
      { id: "m-agentspay", label: "\u201chow do agents pay\u201d", kind: "topic", target: "how do agents pay", from: "f-agentspay", method: "Search" },
      { id: "m-checkout", label: "\u201cagent checkout\u201d", kind: "topic", target: "agent checkout", from: "f-agentspay", method: "Search" },
    ],
  },
  // The Patterns panel's stand-ins as the team gave them (124), SAMPLE.
  patterns: {
    trends: {
      "m-checkout": { title: "Agents paying at checkout", evidence: "4 new threads today" },
      "m-polar": { title: "Polar shipped usage billing", evidence: "312 comments today, your competitor" },
      "m-agentspay": { title: "How agents pay", evidence: "fading since yesterday" },
    },
  },
  // display-content.md section 2 (SAMPLE). The angle uses only what notes/tracks/creem.md states.
  story: {
    rejected: {
      watch: "m-polar", fired: "New entry: Dashboard bug fixed", event: "Polar: \u201cDashboard bug fixed\u201d", mark: "globe", score: 31,
      reasons: [{ text: "on your topic", ok: true }, { text: "1 source", ok: false }, { text: "your audience does not care", ok: false }],
    },
    fires: {
      watch: "m-checkout", fired: "4 new results", event: "Agents start paying at checkout", mark: "hackernews", score: 87,
      reasons: [{ text: "on your topic", ok: true }, { text: "4 sources agree", ok: true }, { text: "your audience asks", ok: true }],
      angle: "Agents search, buy and receive. You set the limit.",
      trend: {
        id: "c-agent-checkout", title: "Agents start paying at checkout", kind: "topic", strength: "strong",
        note: "SAMPLE: the team's demo story; no checked pages behind it yet.",
        angle: "Agents search, buy and receive. You set the limit.", sources: [],
      },
    },
  },
  facts: [
    {
      text: "Fee of 3.9% + $0.40 per successful transaction, with no monthly or setup fee.",
      source: "https://www.creem.io/pricing",
    },
    {
      text: "Payouts on the 1st and 15th, to a bank account or a USDC wallet; credit wallets and usage billing are listed on the plan.",
      source: "https://www.creem.io/pricing",
    },
    {
      text: "Customer credits: a prepaid balance per customer in any unit, and the API refuses to let a balance go negative.",
      source: "https://docs.creem.io/features/customer-credits/introduction",
    },
    {
      text: "The CLI can migrate a store from Lemon Squeezy, Paddle, Polar or Stripe.",
      source: "https://docs.creem.io/code/cli",
    },
    {
      text: "A hosted MCP server lets AI assistants work with a store after an OAuth sign-in, with no API key.",
      source: "https://docs.creem.io/ai/for-agents/hosted-mcp",
    },
  ],
  watches: [
    { id: "paddle-changelog", label: "Paddle developer changelog", kind: "competitor", target: "https://developer.paddle.com/changelog" },
    { id: "polar-updates", label: "Polar product updates", kind: "competitor", target: "https://polar.sh/docs/changelog/recent" },
    {
      id: "stripe-mp-changelog",
      label: "Stripe Managed Payments changelog",
      kind: "competitor",
      target: "https://docs.stripe.com/payments/managed-payments/changelog",
    },
    { id: "mor-ai", label: "Merchant of record for AI startups", kind: "topic", target: "merchant of record for AI startups" },
    { id: "credits-billing", label: "AI pricing in credits", kind: "topic", target: "AI usage-based billing credits pricing" },
    { id: "hn", label: "Hacker News", kind: "community", target: "https://news.ycombinator.com" },
    { id: "r-saas", label: "r/SaaS", kind: "community", target: "https://www.reddit.com/r/SaaS" },
  ],
  trends: [
    {
      id: "c-lemon-squeezy-winddown",
      title: "Lemon Squeezy winds down and its sellers have to move",
      kind: "competitor",
      strength: "strong",
      note: "Five sites since Nov 16, and the vendor's timeline opens its move tool on Dec 2. Fits: sellers on a closing merchant of record must pick a new one by March 31.",
      angle: "Moving off Lemon Squeezy before March 31: what to check first, and how CREEM's CLI starts the move.",
      sources: [
        {
          url: "https://techstartups.com/2026/11/16/stripe-shuts-down-lemon-squeezy-just-two-years-after-acquisition-giving-businesses-until-march-2027-to-migrate",
          title: "Stripe shuts down Lemon Squeezy just two years after acquisition, giving businesses until March 2027 to migrate",
          site: "techstartups.com",
          date: "2026-11-16",
        },
        {
          url: "https://wisevoter.com/world/2026/11/16/lemon-squeezy-winds-down-sellers-move-stripe",
          title: "Lemon Squeezy Winds Down, Sellers Move to Stripe",
          site: "wisevoter.com",
          date: "2026-11-16",
        },
        {
          url: "https://mjtsai.com/blog/2026/11/19/lemon-squeezy-shutting-down/",
          title: "Lemon Squeezy Shutting Down",
          site: "mjtsai.com",
          date: "2026-11-19",
        },
        {
          url: "https://tiun.io/blog/lemon-squeezy-alternatives",
          title: "Lemon Squeezy is shutting down: alternatives and how to migrate before 31 March 2027",
          site: "tiun.io",
          date: "2026-11-22",
        },
        {
          url: "https://docs.lemonsqueezy.com/migration",
          title: "Migration: Lemon Squeezy is winding down",
          site: "docs.lemonsqueezy.com",
          date: null,
        },
      ],
      drafts: {
        linkedin:
          "Lemon Squeezy stops processing payments on March 31, 2027, and new store sign-ups are already closed. If you sell software through it, you now have to decide where checkout, tax and invoices live next.\n\nCheck three things before you move: who acts as the legal seller, how subscriptions carry over, and how you will bill AI usage.\n\nCREEM is a merchant of record for SaaS and AI products, with credit wallets and usage meters built in. Our CLI has a migrate lemon-squeezy command to start the move.",
        instagram: "Lemon Squeezy shuts down on March 31. Three things to check before you move your store.",
        x: "Lemon Squeezy stops processing payments on March 31, 2027. Moving? Check who is the legal seller, how subscriptions carry over, and how you will bill usage. Then try `creem migrate lemon-squeezy` from our CLI.",
        youtube: "Leaving Lemon Squeezy before March 31: moving a store to CREEM with the CLI, step by step.",
        tiktok: "Your payment provider is closing in March. Here is the short version of what to do next.",
      },
    },
    {
      id: "c-ai-credits-spend-limits",
      title: "AI tools move their pricing to credits and spending limits",
      kind: "topic",
      strength: "middle",
      note: "Two sources, one from Nov 30 and one from October. Fits: credits and usage limits are how CREEM bills.",
      angle: "Credits with a ceiling: how a small AI product can sell prepaid usage without surprise bills.",
      sources: [
        {
          url: "https://www.infoworld.com/article/4254088/when-ai-pricing-moves-to-credits-billing-becomes-a-control-system.html",
          title: "When AI pricing moves to credits, billing becomes a control system",
          site: "infoworld.com",
          date: "2026-11-30",
        },
        {
          url: "https://businessofgtm.com/articles/microsoft-hubspot-ai-pricing-spend-limits",
          title: "Microsoft, HubSpot and Zoom Moved AI Pricing From the Seat to the Spend Limit",
          site: "businessofgtm.com",
          date: "2026-10-25",
        },
      ],
    },
    {
      id: "c-polar-chat-assistants",
      title: "Polar can now be run from ChatGPT and Claude",
      kind: "competitor",
      strength: "weak",
      refusal: "One source only",
      note: "Only Polar's own blog says so, and the post is a month old. Wait for a second source.",
      angle: "Running billing from an AI assistant: what CREEM's hosted MCP lets an agent do with a store today.",
      sources: [
        {
          url: "https://polar.sh/blog/polar-for-claude-and-chatgpt",
          title: "Polar is now in ChatGPT and Claude",
          site: "polar.sh",
          date: "2026-11-03",
        },
      ],
    },
    {
      id: "c-stripe-managed-payments",
      title: "Stripe becomes a merchant of record with Managed Payments",
      kind: "competitor",
      strength: "weak",
      refusal: "Date is in the past",
      note: "Two sources, from February and August. Old news now; the live part of this story is the Lemon Squeezy wind-down.",
      angle: "A payments giant or a specialist as your merchant of record: what a SaaS founder should compare.",
      sources: [
        {
          url: "https://docs.stripe.com/changelog/clover/2026-02-25/managed-payments",
          title: "Introduces Managed Payments, Stripe's merchant of record solution",
          site: "docs.stripe.com",
          date: "2026-02-25",
        },
        {
          url: "https://revenue-sdk.dev/blog/stripe-managed-payments-merchant-of-record/",
          title: "Stripe Managed Payments: Stripe as Merchant of Record, Explained",
          site: "revenue-sdk.dev",
          date: "2026-08-09",
        },
      ],
    },
  ],
};

export const KEENABLE_WS: SampleWorkspace = {
  id: "keenable",
  company: {
    url: "https://keenable.ai",
    name: "Keenable",
    sells:
      "An independent web search index built for AI agents: Search, Fetch, Monitors, SELECT (SQL over the live web) and Time Machine (the web as of a past date).",
    audience: "Developers building AI agents that need to search, read and watch the web.",
    tone: "Technical and plain: short sentences, code before claims.",
    team: "San Francisco team out of stealth in August 2026 with a $26M seed led by Accel; hiring in the Bay Area and Europe.",
    competitors: ["Tavily", "Exa", "Perplexity Search API", "Brave Search API", "Parallel"],
  },
  // Insight rows as the canvas shows them: a label and at most five words (lib/brief.ts).
  // Everything below leads to the run video (main.mp4): Google's Custom Search API ends January 1 (159).
  research: {
    steps: [
      { method: "Search", what: "{site}", result: "{site}: 12 pages", finding: { id: "f-sells", text: "What you sell: Web search for AI agents" } },
      { method: "Fetch", what: "brave.com/search/api", result: "brave.com/search/api, reading", finding: { id: "f-comp", text: "Competitors: Exa, Tavily, Brave" } },
      { method: "Fetch", what: "exa.ai", result: "exa.ai: 9 pages" },
      { method: "Fetch", what: "reddit.com/r/webdev", result: "reddit.com/r/webdev, reading", finding: { id: "f-aud", text: "Audience: Developers with site search" } },
      { method: "Fetch", what: "tavily.com", result: "tavily.com: 7 pages" },
      { method: "Fetch", what: "developers.google.com/custom-search", result: "developers.google.com/custom-search, reading", finding: { id: "f-team", text: "Talked about now: Google search API shutdown" } },
      { method: "Search", what: "\u201ccustom search api\u201d news.ycombinator.com", result: "news.ycombinator.com: 14 results" },
      { method: "Fetch", what: "{site}/blog", result: "{site}/blog, reading", finding: { id: "f-voice", text: "Your voice: Plain, technical" } },
    ],
    // Exactly three Monitors (144): Google's notice fires; Hacker News and r/webdev are where developers ask.
    monitors: [
      { id: "m-google", label: "Google Custom Search API · deprecation notice", kind: "site", target: "https://developers.google.com/custom-search/v1/overview", from: "f-team", method: "Monitor" },
      { id: "m-hn", label: "Hacker News · \u201ccustom search api\u201d", kind: "community", target: "https://news.ycombinator.com", from: "f-team", method: "Fetch" },
      { id: "m-webdev", label: "r/webdev · search API alternatives", kind: "community", target: "https://www.reddit.com/r/webdev", from: "f-aud", method: "Fetch" },
    ],
  },
  // SAMPLE: the team's scripted trend lines for the demo (159); the counts are stand-ins, not measured.
  patterns: {
    trends: {
      "m-google": { title: "Google Custom Search API ends January 1", evidence: "28 days left · 340 comments on Hacker News today" },
      "m-hn": { title: "Developers asking for a replacement", evidence: "62 new threads this week" },
      "m-webdev": { title: "Search API pricing compared", evidence: "threads on Hacker News and Reddit" },
    },
  },
  // The run the demo shows: Google's notice crosses the line. The angle is the run video's own words.
  story: {
    fires: {
      watch: "m-google", fired: "shutdown confirmed for 1 Jan", event: "Google's Custom Search API ends January 1", mark: "globe",
      sourceUrl: "https://developers.google.com/custom-search/v1/overview",
      score: 87, reasons: [{ text: "on your topic", ok: true }, { text: "4 sources agree", ok: true }, { text: "your audience asks", ok: true }],
      angle: "Your search box needs a new API. Switch before January 1.", trend: "k-google-cse-shutdown",
      // The team's reference for the run video (163): linked, never downloaded or shown as a still.
      reference: { platform: "tiktok", handle: "@pagolink", name: "PagoLink.co", url: "https://www.tiktok.com/@pagolink/video/7708429114167938325" },
    },
  },
  facts: [
    {
      text: "Products: Search, Fetch, Monitors, SELECT (SQL over the live web), Time Machine (the web as of a past date) and x402 pay-per-request.",
      source: "https://docs.keenable.ai/llms.txt",
    },
    {
      text: "Search and fetch are free without a key; with a key an organisation gets 100,000 free requests a month, then $4 per 1,000.",
      source: "https://docs.keenable.ai/pricing",
    },
    {
      text: "Monitors watch the web for new pages on a topic, or watch one page, and send signed webhooks; free for now up to 100 monitors.",
      source: "https://docs.keenable.ai/changelog",
    },
    {
      text: "SELECT runs one read-only SQL query over live web results; an agent with no account can pay $0.10 per query over x402.",
      source: "https://docs.keenable.ai/select",
    },
  ],
  watches: [
    { id: "tavily-changelog", label: "Tavily changelog", kind: "competitor", target: "https://docs.tavily.com/changelog" },
    { id: "exa-changelog", label: "Exa changelog", kind: "competitor", target: "https://exa.ai/docs/changelog" },
    { id: "brave-api", label: "Brave Search API", kind: "competitor", target: "https://brave.com/search/api/" },
    { id: "parallel-blog", label: "Parallel blog", kind: "competitor", target: "https://parallel.ai/blog" },
    { id: "agent-search", label: "Web search API for AI agents", kind: "topic", target: "web search API for AI agents" },
    { id: "hn", label: "Hacker News", kind: "community", target: "https://news.ycombinator.com" },
    { id: "r-localllama", label: "r/LocalLLaMA", kind: "community", target: "https://www.reddit.com/r/LocalLLaMA" },
  ],
  trends: [
    {
      id: "k-google-cse-shutdown",
      title: "Google Custom Search API ends January 1",
      kind: "topic",
      strength: "strong",
      note: "Four sites in the last two weeks, Google's own page among them. Fits: every app and agent on that API needs a new search backend within a month.",
      angle: "Replacing Custom Search in an agent: try one of your own queries on Keenable, no key needed.",
      sources: [
        {
          url: "https://dev.to/specstream/29-days-until-google-custom-search-shuts-down-free-repo-scanner-and-drop-in-replacement-4008",
          title: "29 Days Until Google Custom Search Shuts Down: Free Repo Scanner and Drop In Replacement",
          site: "dev.to",
          date: "2026-12-03",
        },
        {
          url: "https://www.tinyfish.ai/blog/google-custom-search-api-alternative",
          title: "Google Custom Search API Alternative: What to Switch To Before 2027",
          site: "tinyfish.ai",
          date: "2026-11-25",
        },
        {
          url: "https://digitalmatters.me/web-design/google-custom-search-api-shutdown/",
          title: "Google Custom Search JSON API Ends January 1, 2027: How to Check Your Site Search and What to Move To",
          site: "digitalmatters.me",
          date: "2026-11-24",
        },
        {
          url: "https://developers.google.com/custom-search/v1/overview",
          title: "Custom Search JSON API",
          site: "developers.google.com",
          date: "2026-11-19",
        },
      ],
      drafts: {
        linkedin:
          "Google ends its Custom Search JSON API for existing customers on January 1, 2027. If your product or agent still calls it, its search step stops working in under a month.\n\nKeenable is a web search index built for AI agents. Search returns a title, URL, snippet and publish date for each result; Fetch turns a page into markdown. Both work without an API key, so you can test before you sign up.\n\nTake one real query from your codebase, run it on Keenable, and compare.",
        instagram: "Google's Custom Search API switches off on January 1. Here is the swap, one query at a time.",
        x: "Google's Custom Search JSON API ends for existing customers on January 1, 2027. If an agent of yours still calls it, swap the backend now. Keenable search and fetch run without a key, so you can test one real query today.",
        youtube: "Replacing Google Custom Search in an AI agent: one query, side by side, on Keenable.",
        tiktok: "Google turns off its Custom Search API on January 1. If your agent uses it, watch this.",
      },
    },
    {
      id: "k-x402-search",
      title: "Search APIs let agents pay per call with x402",
      kind: "topic",
      strength: "middle",
      note: "Two sources, both from mid-November. Fits: Keenable takes x402 too, so the question is what an agent gets for each paid call.",
      angle: "An agent with a wallet and no account: what a paid search call should give back for the money.",
      sources: [
        {
          url: "https://brave.com/blog/search-api-agentic-payments/",
          title: "The Brave Search API now accepts agentic payments via the x402 protocol",
          site: "brave.com",
          date: "2026-11-12",
        },
        {
          url: "https://docs.tavily.com/documentation/machine-payments/x402",
          title: "Tavily x402",
          site: "docs.tavily.com",
          date: "2026-11-13",
        },
      ],
    },
    {
      id: "k-parallel-model-labs",
      title: "Parallel offers its web index to model labs for training",
      kind: "competitor",
      strength: "weak",
      refusal: "One source only",
      note: "Only Parallel's own launch post, dated Dec 1. Wait for a second source.",
      angle: "Searching the web as it was on a past date: where Keenable's Time Machine fits in training and evals.",
      sources: [
        {
          url: "https://parallel.ai/blog/parallel-for-model-labs",
          title: "Introducing Parallel for Model Labs",
          site: "parallel.ai",
          date: "2026-12-01",
        },
      ],
    },
    {
      id: "k-exa-3",
      title: "Exa 3.0 adds a cheaper Lite search tier",
      kind: "competitor",
      strength: "weak",
      refusal: "Date is in the past",
      note: "Two sources, both from Oct 19. Six weeks old, too late to react to.",
      angle: "What a search call should cost an agent, shown with Keenable's free monthly allowance.",
      sources: [
        {
          url: "https://exa.ai/blog/exa-3",
          title: "Introducing Exa 3.0",
          site: "exa.ai",
          date: "2026-10-19",
        },
        {
          url: "https://magica.com/news/exa-3-search-api-lite-cost-freshness",
          title: "Exa 3.0 adds cheaper Lite search with cached page content",
          site: "magica.com",
          date: "2026-10-19",
        },
      ],
    },
  ],
};
