# Arctic idea swarm: report, ROUND 1 (2026-12-03, written about 11:35 EET)

What this is: six lens agents plus one fact-check agent ran in parallel for 3 to 7 minutes each; three steering messages arrived during the run and are answered here (24-hour clock ranked in section 2, security wedges in 2a, CREEM eight-feature checklist in 3a); I ran three live Keenable checks myself and spot-checked the agents' key claims (team quotes, CREEM prohibited list, CREEM endpoints). Nothing was built and no repo file was changed. Tags: VERIFIED-TODAY = page or endpoint read today; SNIPPET = search-result text only; FROM-MEMORY/NOTES = not checked today. Anything not tagged VERIFIED-TODAY is unverified.

One finding reshaped the list: CREEM's prohibited list (notes/sponsors/docs/creem/llms-full.md:26674, 26685, 26687, 26698) rules out paid backlinks, prediction markets and cash-prize games, balances redeemable for cash, and "marketplaces or third-party merchant-funded customer payouts". Ideas that settle a bet, sell placements or pay out to people outside CREEM's own affiliate and split features are dead on that list, whatever their demo (one over-reading of this is corrected in section 3a).

## 1. THE PICK

**Who's Asking: a checkout whose price is set by what the open web proves about the buyer.** A SaaS seller's startup / non-profit / company-size discount is granted or refused at checkout in seconds, with a source per fact, and the licence tier ends itself when the fact stops being true.

Three lenses arrived at this independently (B "Haggle", C "Threshold", E "Who's Asking").

It is the pick on the brief's rule (demo first), and it uses more of CREEM's eight workshop features naturally than any other shortlist row (section 3a: three in the core loop, seven with stretch beats, against two and three for the security wedge). **On demo alone it is a narrow win over the security wedge "Not affected, proven" (section 2a, rank 2)**, which is weaker on stage, stronger on "the problem matters", and matches the team's words "the security idea was the best so far". The choice between the two is the team call in section 7.

**60-second demo script**

| Time | On screen |
|---|---|
| 0:00-0:08 | "Every SaaS has a startup discount. It is a form someone reviews by hand, anyone can lie in it, and nobody checks again after the Series B. Ours checks at the checkout. Name a company." |
| 0:08-0:14 | A judge names a company. The driver types its domain into the discount box of an ordinary checkout page showing list price, and claims "we are a small startup". |
| 0:14-0:30 | An evidence table fills row by row: funding raised, stage, headcount, founded. Each cell links to its source (Keenable Search, then Fetch on the top hit). |
| **0:30-0:38 ★ THE MOMENT** | **A stamp lands on the judge's own company ("Series B, not a startup: list price" or "Early stage: startup tier") and the price on the real CREEM checkout changes in front of them.** A second judge's company gets a different price. |
| 0:38-0:52 | Test card. Side log: signed `checkout.completed` verified, licence key issued carrying the tier, `licenses/validate` returns active. |
| 0:52-1:00 | "Graduation": a replayed Keenable Monitor webhook ("announces funding round") flips the key to full price. Say aloud that it is replayed; Monitors run every 10 minutes. |

Evidence it can run: today's keyless searches for six companies came back in 0.4-1.7 s with the deciding fact in the first results (section 5, test set 3). Fallback: pre-run every sponsor and judge company in the morning; an unknown company gets "not enough public evidence: list price, manual review".

Weakest points, stated plainly: (1) a wrong fact about a judge's own company, said on stage; bare names are ambiguous ("Reaktor" returned a nuclear-reactor page), so the input must be a domain. (2) The team's recorded rule "the problem must matter (a fake discount does not)" (earlier team notes) was said about consumer fake-discount checks; the team may read this the same way. (3) The "you said competitor X is cheaper" claim type is not safe: fetch-with-prompt returned usable prices for 2 of 8 vendor pricing pages (section 5, test set 2). Keep the demo on who-the-buyer-is claims.

## 2. Top 5 shortlist

Ranked by demo quality, then both tools central, then sellability.

| # | Idea | Problem | Demo moment | Keenable role | CREEM role | Who pays, unit | Precedent (URL + tag) | Biggest risk | The one check that kills it |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Who's Asking** (proof-priced checkout) | Discount programmes are a form reviewed by hand; anyone can lie; nobody re-checks | Judge names a company; the price on the checkout flips with a cited reason | Search + Fetch for the fact table (tested), SELECT as deep view (untested), Monitor for "graduation" | Discount by API (`creem.discounts.create`, discounts.md:42), `discountCode` on checkout (checkout.md:97), signed webhook, licence key with tier (license-keys.md:94, 238), subscription upgrade | SaaS sellers with a discount programme, CREEM merchants first; per verification (price level not set) | Vendr YC S19 https://www.ycombinator.com/companies/vendr VERIFIED-TODAY; Middesk YC W19 https://www.ycombinator.com/companies/middesk VERIFIED-TODAY; SheerID https://www.sheerid.com/ VERIFIED-TODAY (not YC); Promi YC S24 https://ycombinator.com/companies/promi FROM-NOTES | Wrong fact about a judge's company; "does this problem matter" | Run the 11 judges' and sponsors' companies by domain: fewer than about 8 correct with a source in under 30 s kills it. Second: CREEM test mode refuses a per-checkout discount by API |
| 2 | **Not affected, proven** (security wedge a) | After a famous vulnerability, customers email "are you affected by X?"; answering takes engineers days and stalls deals | Paste the CVE and the repo; in 60 s a dated public "not affected" page appears and the customer's check of its key turns green; a replayed advisory update flips it to "re-check" | Search + Fetch for the advisory, affected versions and exploitation status (fresh: section 5, test set 4); Monitor on the advisory page | One credit debited per statement, reversed when no verdict can be reached (credits-usage-metering.md:462, 487); statement id is a licence key the customer validates; deactivated when the advisory changes | CTO or security lead of a 10-200 person B2B software vendor; per statement, no subscription | SafeBase https://ycombinator.com/companies/safebase; Wolfia (YC S22) https://ycombinator.com/companies/wolfia; Skypher (YC W20) https://ycombinator.com/companies/skypher; Stacksi (YC W21) https://ycombinator.com/companies/stacksi, all SNIPPET (Keenable results today, pages not opened); OpenVEX `not_affected` status https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md SNIPPET | "Funded teams already sell it": scanners (Snyk, Aikido, Socket) tell you whether you are affected; unverified that none issues the customer-facing proof | Read one of the four YC pages and one scanner's product page: if any already issues a dated, customer-verifiable "not affected" statement per vulnerability, it is a copy |
| 3 | **Receipt** (pay per cell that holds; lens C "Holds") | AI research bills the same for a sourced fact and an invented one | Table fills, the wallet ticks down one debit per cell; a re-read turns failed cells red and the balance climbs back | SELECT cited cell is the unit sold (untested); Fetch live re-read is the verifier | Credits debit per cell, reverse per failed cell with `reversal_of`, top-up by checkout | Analysts, ops, VC associates; per verified cell | Lago YC S21 https://www.ycombinator.com/companies/lago VERIFIED-TODAY (billing, adjacent); Exa Websets https://exa.ai/docs/websets SNIPPET | Sits beside the rejected "AI-answer fact check"; thin layer on SELECT; buyer vague | Time one SELECT of about 20 cells: over about 30 s, or no plain-HTTP SELECT with a key, and the moment cannot be shown live |
| 4 | **Shelf** (can an AI agent find your product; pay when it does) | Buyers ask agents; founders cannot see whether agents find them | Judge names their product and one buying question; the ranked list an agent's search returns appears with them highlighted or missing | Search is the thing measured; Monitor on the search | Credits debit when the brand enters the results, reverse when it leaves | Founder or head of growth; per tracked question per month in which you appear | AthenaHQ YC W25 https://www.ycombinator.com/companies/athenahq VERIFIED-TODAY; The Prompting Company YC S25 https://www.ycombinator.com/companies/the-prompting-company VERIFIED-TODAY | Measures one index, not ChatGPT; the "we fixed your rank" half cannot happen in 90 s; near the rejected lead finder | Run 10 buying questions twice, 10 minutes apart: unstable order makes per-result billing noise |
| 5 | **24-hour clock** (CRA Article 14) | An actively exploited hole in a product sold in the EU starts 24 h / 72 h / 14-day reporting duties | Countdown starts from a dated capture; staged container is probed, fixed, re-probed; three drafts render; pay per incident, refund if the retest fails | Monitor on the exploited-vulnerability page, dated copy as clock start, sources for every claim | Per-incident checkout or credit, `POST /v1/refunds` when the fix fails | Product-security owner at an EU-market manufacturer of installable software or devices, medium-sized and up; per incident | Patchstack managed Article 14 reporting https://patchstack.com/articles/launching-managed-cra-article-14-reporting-for-open-source-maintainers/ SNIPPET; no YC company found (one search) | Buyer is not in the room (pure SaaS is out of scope); five moving parts in 90 s; the product cannot file | The ENISA platform has no API (FAQ 15, VERIFIED-TODAY): if "files the report" is the payoff the team needs, it is a triage tool |

Where the 24-hour clock stands on its doubts (lens G; EUR-Lex itself was unreadable, article text read on a mirror and cross-checked with Commission and ENISA pages):
- **Deadlines:** Art. 14(2): 24 h early warning and 72 h notification from "becoming aware"; final report "no later than 14 days after a corrective or mitigating measure is available". VERIFIED-TODAY (mirror + https://digital-strategy.ec.europa.eu/en/policies/cra-reporting).
- **Start date:** Art. 71(2): Article 14 applies from 11 September 2026, so it is in force today; the rest from 11 December 2027. VERIFIED-TODAY.
- **Scope:** "product with digital elements" plus its remote data processing; Recital 12 sends standalone SaaS to NIS2. Most hackathon-style startups are out of scope (inference, no number). VERIFIED-TODAY (mirror).
- **Fines:** up to EUR 15 000 000 or 2.5 % of turnover for Article 14 (Art. 64(2)); Art. 64(10)(a) exempts micro and small enterprises from fines for missing the 24-hour early warning only. VERIFIED-TODAY on the mirror; the paragraph range in the derogation should be re-read on EUR-Lex before it goes on a slide.
- **ENISA survey:** real: 194 organisations, February-March 2026, 66 % had heard of the CRA. VERIFIED-TODAY (ENISA news page; PDF not opened). It has no figure on reporting readiness.
- **Countdown demo:** runs reliably only with a local fixture page, a pre-cached container, recorded model output and CVE-2021-41773 (Apache 2.4.49 path traversal, in CISA KEV, VERIFIED-TODAY). Untested.
- **One catch:** the clock starts when the manufacturer becomes aware, so the monitor's dated copy starts the clock; it does not buy time.

## 2a. Security direction: three very specific wedges, ranked by demo

Asked for by the team ("the security idea was the best so far ... It needs to be very specific"). Pool weighed: the team's (a), (b), (c) and one of my own (d).

1. **(a) Not affected, proven.** The morning a famous vulnerability lands and a customer emails "are you affected by CVE-X?", the CTO of a 10-200 person B2B software vendor pastes the CVE and the repo and gets, in 60 seconds, a dated public "not affected" statement in OpenVEX form whose key the customer can check, paid per statement and reversed if no verdict is reached.
   - Why first: the input is an unambiguous id, the check is a deterministic version match against the advisory's affected range, and the output is one page. Keenable returned a vendor statement dated the day of disclosure for CVE-2025-55182 (vercel.com/changelog) and a new exploitation alert dated 2026-12-01 in 0.57 s.
   - It should accept a compromised package version as "X" too, which absorbs wedge (b).
   - Open: the four YC companies answer questionnaires from stored policy documents (per their YC snippets); that none checks the code against a fresh advisory is unverified.
2. **(b) Bad version.** The hour an npm package is reported compromised, the engineering lead of a team with a JavaScript repo drops in the lockfile and gets one line (installed or not, which version) plus the list of secrets to rotate, each cited to the advisory.
   - Demo is a red flash on a staged lockfile and works every time; Keenable returned the nx, axios (April 2026) and TanStack (May 2026) compromise write-ups.
   - Why second: free scanners already flag bad versions, and CREEM is a plain pay-per-check. Best used as an input type of (a), not alone.
3. **(d) Vendor exposure table (mine).** When the boss asks "are any of our vendors hit by X?", the IT lead of a 50-500 person company names the SaaS tools they use and gets a table of each vendor's public statement on X, one source per cell, paying only for rows where a statement was found.
   - Judge-named input (their own stack) and the best fit for Keenable SELECT.
   - Why third: one live query only; for most vulnerabilities most vendors publish nothing, so the table is mostly "no statement" outside the famous cases.
4. **(c) 24-hour clock.** Ranked last of the four on demo for the reasons in the table above. Its best part, the dated record with sources, is already inside (a); the three Article 14 drafts could be an add-on for in-scope manufacturers.

## 3. Top 3 in detail

### 3.1 Who's Asking

- **Ours, not a sponsor feature:** CREEM has discounts and licence keys but no notion of who is eligible; Keenable returns pages, not prices. The product is the eligibility decision and its re-check. SheerID is a separate company doing this for consumers, which is the evidence that it is a product and not a checkout setting.
- **Judges (lens E, from notes/judges/):** likes: Samuel Pitko (checkout to webhook to unlock in one loop), Martins Jurkans (beyond a button; "would really run for a merchant"), Vyacheslav Koliyanov (webhook-driven tier change, if graduation is done correctly), Louis Rosenthal, Alexander Fedchin, George Trushevskij (will ask for measured accuracy). Mixed or indifferent: Natalie Chan (wrapper depth), Miha Pavlovič (market size), Inès Masson, Klaus Julin, Kirill Makarov.
- **Ask at the CREEM desk:** (1) can a discount be created and attached per checkout by API in test mode, or must we create one product per quote? (2) is there a call to disable a whole licence key, or only `deactivate` per instance (license-keys.md:355)? (3) does a free product with the licence add-on issue a key through checkout? (4) does verifying company size from the web count as restricted "B2B lead generation and data enrichment software" (llms-full.md:26708)?
- **Ask at the Keenable desk:** (1) is SELECT callable over plain HTTP with an API key, and how long does a 5-row table take? (2) can a Monitor run be triggered on demand for the stage? (3) what are the `cards.keenable.ai` company funding pages that showed up in results, and may we lean on them?
- **4-hour split:**
  - Person 1 (CREEM): product, discount by API, checkout, raw-body webhook verification with idempotency, licence activate/validate, tier flip on the graduation event.
  - Person 2 (Keenable + decision): domain to fact table (Search, Fetch, extraction with a recorded fixture test), the tier rule, the "not enough evidence" refusal, morning pre-run of judge and sponsor companies.
  - Person 3 (stage): the checkout page with the evidence table and the stamp, the side log, the replayed Monitor webhook, then the 2-minute video.

### 3.2 Not affected, proven

- **Ours, not a sponsor feature:** neither sponsor touches code or advisories. Keenable supplies the fresh advisory a model cannot know; CREEM supplies the per-statement meter and the key the customer checks.
- **Judges:** likely likes from Klaus Julin (agent does real work, security), George Trushevskij (dated proof with receipts), Vyacheslav Koliyanov (debit/reverse with idempotency keys), Miha Pavlovič (resilience framing), Natalie Chan (reliability, a named payer). This is my reading of the judge notes, not checked by a lens.
- **Ask at the CREEM desk:** questions (2) above, plus: is debit-then-reverse as pay-on-result an intended use of credits, and do `refund.created` and credit reversals fire promptly in test mode?
- **Ask at the Keenable desk:** Monitor on a single advisory URL with on-demand trigger; whether `published_at` is publish, modified or crawl time (two results today carried tomorrow's date).
- **4-hour split:**
  - Person 1 (CREEM): credit pack checkout, debit per statement, reverse on "no verdict", licence key as statement id, validate endpoint behind the public page.
  - Person 2 (check engine): advisory lookup via Keenable, affected-range extraction with a recorded fixture, lockfile version match (deterministic, test first), OpenVEX output.
  - Person 3 (stage): the statement page, the customer's "verify" view, the replayed advisory-update webhook that flips it, the video.

### 3.3 Receipt

- **Ours, not a sponsor feature:** Keenable's own docs say SELECT extraction is not fact-checked (notes/sponsors/keenable.md:57-58); the product is the re-check and the refusal to bill for what fails it.
- **Judges (lens E):** strongest with Vyacheslav Koliyanov, Samuel Pitko and George Trushevskij; Miha Pavlovič objects on defensibility.
- **Ask at the desks:** CREEM: rate limit on dozens of debits and reversals in a few seconds. Keenable: SELECT latency and plain-HTTP access.
- **4-hour split:** Person 1 wallet (checkout top-up, debit, reverse, exhausted event); Person 2 SELECT table and the live re-read verifier; Person 3 the table-plus-receipt screen and a stored run that contains a failing cell.

## 3a. CREEM eight-feature checklist (workshop takeaway: MCP, CLI, subscriptions, credits, licence keys, revenue splits, affiliates, storefronts)

"Core" = inside the one demo loop. "Stretch" = one extra beat, natural to the product but not needed for the loop. "No" = would be forced. Doc references are to notes/sponsors/docs/creem/. None of these calls was made today.

| Feature | 1 Who's Asking | 2 Not affected, proven | 3 Receipt | 4 Shelf | 5 24-hour clock |
|---|---|---|---|---|---|
| **MCP** (hosted `mcp.creem.io/mcp`, mcp-and-ai-agents.md) | Stretch: the deal-desk agent mints the discount through CREEM's MCP tools instead of our own API call | No | No | Stretch: the buyer agent purchases through MCP | No |
| **CLI** (cli.md; forwards webhooks locally, webhooks.md:76) | Dev-side only: webhook forwarding and seeding products | Dev-side only | Dev-side only | Dev-side only | Dev-side only |
| **Subscriptions** (subscriptions.md:609 upgrade, pause) | Core: the tier is a subscription; "graduation" is an upgrade | Stretch: a watch that keeps statements current; conflicts with the team's "not a subscription" (docs/DECISIONS.md:23) | No | Stretch: tracked question set | No (per incident) |
| **Credits** (credits-usage-metering.md:462 debit, :487 reverse) | Core: the seller pays per verification, reversed when no sale closes | Core: one credit per statement, reversed on "no verdict" | Core: debit per cell, reverse per failed cell | Core: debit when found, reverse when lost | Stretch: incident credits |
| **Licence keys** (license-keys.md:94, :238, :355) | Core: the key carries the tier and stops validating when the fact changes | Core: the statement id the customer checks | No | No | Stretch: the dated "not affected" record as a key |
| **Revenue splits** (`POST /v1/splits`, llms-full.md:1778; needs verified stores) | Stretch, business model: our cut of each full-price sale recovered. Not demoable in test mode by the docs | No | No | No | No |
| **Affiliates** (`POST /v1/affiliates/invites`, llms-full.md:1715-1719; programme and `?ref=` links, :13213-13289) | Stretch: "partner perk". The buyer says "we are in accelerator X's programme"; Keenable checks X's public portfolio page; the partner tier applies and the sale is credited to X as affiliate. Replaces partner codes that leak | No | No | No | No |
| **Storefronts** (llms-full.md:18868; hosted page listing a store's products) | Stretch: the desk sits in front of the seller's storefront links. Thin | No | No | Core-ish: the storefront is what the agent must find and buy from | No |
| **Count: core / with stretch** (dev-side CLI not counted for anyone) | **3 / 7 (storefront thin)** | 2 / 3 | 1 / 1 | 2 / 4 | 0 / 2 |

Reading it: preferring ideas that use more of the eight naturally widens the pick's lead. The security wedge is strong on credits and licence keys and has no honest use for splits, affiliates or storefronts.

Correction this checklist forced: lens C and I first read the prohibited line "third-party merchant-funded customer payouts ... referral payouts" (llms-full.md:26698) as killing every idea that pays a recommender. CREEM has its own affiliate programme with an API, so paying affiliates through that feature is CREEM's function, not a prohibited product. "Mention Pay" (find everyone who already recommends a product, make them affiliates) is therefore alive, and it would use affiliates, splits, storefronts and MCP. It stays out of the top 5 because the team already called its family "generic GTM software", invitations go by email (which we would not have without collecting personal data), and a judge's own small product may have no public recommenders. Whether the prohibited line touches it is for the CREEM desk.

Extra desk question from this section: how is a checkout attributed to an affiliate by API (only the `?ref=` link, or a field on checkout create), and do affiliate commissions appear in test mode?

## 4. The team's selection rules (lens F, quotes spot-checked against the extracted chat)

Turn numbers refer to the extracted morning chat. Each quoted string below was found exactly once in the extract.

1. **The idea decides, not the build.** [23] "tehcnical doenst matter. its mostly idea, and cracked ideaiton"
2. **Someone must obviously buy it.** [5] "the game facotry had no usescase"; [30] "nobodf buys patches for opensour. that doesn make sense."
3. **CREEM is the hard part and must be more than a charge.** [28] "the hard part is isung creem! and it needs to crazy"
4. **Both tools, fully.** [28] "we ned to use the whole both prouct"; [45] "i sadi we need to use creem and kenebale!"
5. **Sensible is not enough; it must impress.** [45] "nothign is imposresive"
6. **Proven by YC, a top hackathon winner or glendon.** [30] "all ideas shoul be proven already kinda with yc statusp"
7. **No-brainer, as at Big Berlin Hack** (notes/HACKATHON.md:3-8): "A problem everybody faces. No niche; understood in seconds." / "A no-brainer solution that works in the demo, with a polished, clean UI." / "Tailored a little to the judges' opinions."
8. **The problem must matter** (recorded, not verbatim; earlier team notes): "the problem must matter (a fake discount does not)"
9. **Ours, not a sponsor's feature** (intent): "that is only what CREEM does; they fix it, not us."
10. **Pay per use, not subscription** (docs/DECISIONS.md:23, never withdrawn): "you can hire the oncall security agent when you use them. so its not a subscription you only use it when it gets attacked"
11. **Newest, today:** "the security idea was the best so far, but still nothing that is a no-brainer and fixes something specific. It needs to be very specific."

What the team was circling (lens F): money sits in CREEM and moves by itself when Keenable shows cited proof, on something a judge names. The parts that survived every rejection were pay-only-when-it-worked, the cited table, and webhooks driving money. What killed each carrier was the thing being sold: unwanted (games, patches), fake (synthetic buyers), already sold (security fix), niche (CRA), or a sponsor feature (repo to store).

Why each idea died, where the team's words exist: game factory [5] "had no usescase"; security fix agent [9] "so the idea woudl be free bot protection we sell ? thats it ?"; patch shop [30]; 1,000 AI customers [32] "synthteniv market doens make sesne edud"; grant finder, toll booth and the round-6 list [45] "nothign is imposresive". For "Owed", fact check, used-car check, scam check, fund the feature and price-drop refund there is no team quote in the chat; they died on the assistant's reasoning or are known only from the brief.

## 5. What each live Keenable test returned

All calls keyless, header `X-Keenable-Title: hackathon-test`. SELECT, Monitors and Time Machine were **not** tested by anyone (no keyless route, no key used).

**Test set 1 (lens D): 39 searches, 1 fetch.** All HTTP 200, no 429. 35 of 39 searches took 0.39-0.93 s. `published_after` accepted 1h, 1d, 3d, 7d, 1mo. Finnish and German queries returned same-week native results. Rate-limit header: limit 1000, per IP per hour per the docs, shared by everyone on one egress address.

| Query | n | s | Freshest | Top sites | Verdict |
|---|---|---|---|---|---|
| startups that announced a Series A this week | 8 | 0.41 | 12-03 | prnewswire, thesaasnews | stage-worthy |
| AI hackathons in Europe December 2026 | 8 | 0.62 | 12-04 (future date) | hackathonradar, luma | stage-worthy |
| new restaurant openings Helsinki | 8 | 0.44 | 11-30 | timeout, sotto.fi | stage-worthy |
| Wolt news today | 8 | 0.40 | 12-02 | press.wolt.com | stage-worthy |
| Nokia uutiset tänään | 8 | 0.48 | 12-03 | nokia.com, kauppalehti.fi | stage-worthy |
| Supercell | 8 | 0.58 | 11-18 | wikipedia, supercell.com | junk for news (bare name) |
| Reaktor (1mo) | 8 | 0.88 | 11-27 | linkedin, wikipedia "Nuclear reactor" | wrong entity |
| Kone Oyj uutiset (7d) | 8 | 0.67 | 12-01 | investing.com, plus Konecranes | entity confusion |
| Notion pricing per seat per month | 8 | 0.69 | 12-01 | third-party pricing blogs | works, not the vendor page |
| SaaS price increase announced (7d) | 8 | 0.45 | 12-01 | blog.jetbrains.com, pricingsaas.com | stage-worthy |
| Vercel pricing (realtime) | 8 | 0.49 | 11-23 | vercel.com | stage-worthy |
| Linear app pricing per user | 8 | 0.49 | 11-21 | linear.app/pricing.md | stage-worthy |
| tarjouspyyntö ohjelmistokehitys hankintailmoitus (1mo) | 8 | 0.52 | 12-03 | hellotender.eu, otnox.com | stage-worthy (Espoo tender) |
| public tender software development Finland deadline (1mo) | 8 | 0.46 | 12-03 | ted.europa.eu | stage-worthy |
| hankintailmoitus site:hankintailmoitukset.fi | 8 | 0.47 | undated | Hilma | works, no dates |
| konkurssiin haettu yritys (7d) | 8 | 0.65 | 12-02 | yle.fi, kauppalehti.fi | stage-worthy |
| company files for bankruptcy (3d) | 8 | 0.51 | 12-02 | euronext, ft.com | stage-worthy |
| product recall announced (3d) | 8 | 0.39 | 12-03 | fda.gov | stage-worthy |
| OpenAI API deprecations changelog | 8 | 0.57 | undated | developers.openai.com | right pages, no dates |
| Stripe API changelog breaking changes (1mo) | 8 | 1.23 | 11-27 | docs.stripe.com | stage-worthy |
| GitHub status incident (1d) | 8 | 0.82 | 12-03 | third-party mirrors | official page not on top |
| who is the CEO of Nokia | 8 | 0.79 | n/a | nokia.com, sec.gov | stage-worthy |
| iPhone 17 Pro price Finland | 8 | 3.83 | undated | prisma.fi, hinta.fi | works, slow |
| Verkkokauppa.com Sony WH-1000XM6 hinta | 8 | 3.72 | 12-03 | verkkokauppa.com | works, slow |

The remaining rows (open-source LLM releases, Slush, GitHub Copilot pricing, municipal RFPs, Northvolt, EU AI Act dates, Mietpreisbremse, a 1-hour news filter, six precedent lookups) are in the lens file; all returned results, none changed a verdict. Keyless fetch with a prompt on 2 URLs took 5.65 s: vercel.com/pricing came back as "Hobby: $0/mo. Pro: $20/mo. Enterprise: Custom"; the Hilma front page returned nothing usable.

`published_at` is not a reliable publish date: two results were dated tomorrow, old YC launch pages came back dated 2026-11-26, and official changelog and pricing pages often have none.

**Test set 2 (mine): fetch-with-prompt on 8 vendor pricing pages, two prompts.**

| Page | Strict prompt (price per user + SSO) | Loose prompt, live read |
|---|---|---|
| linear.app/pricing | no prices (5.0 s) | Free $0, Basic and Business "not specified" (6.3 s) |
| notion.com/pricing | nothing (1.2 s) | nothing (3.7 s) |
| slack.com/pricing | nothing (1.8 s) | nothing (3.2 s) |
| figma.com/pricing | nothing (6.2 s) | ten bare prices with no plan names (7.9 s) |
| posthog.com/pricing | no prices (1.5 s) | "Free: $0, Pay-as-you-go: $0" (2.6 s) |
| cursor.com/pricing | four plans with prices (1.7 s; plan names look odd, not checked) | error `target_wrong_page` (13.6 s) |
| creem.io/pricing | nothing matching the prompt (1.4 s) | not run |
| supabase.com/pricing | Free $0, Pro $25, Team from $599 (1.5 s) | not run |

Result: usable plan prices from 2 of 8 vendor pages. A Search for "Linear pricing per user per month Basic Business plan" did return $10 and $16 from linear.app/pricing.md and four blogs. So prices should come from Search snippets, not from fetching the vendor page, and "name any SaaS tool, we read its pricing page live" is not safe on stage. This weakens Renewal Guard, Pricing Lab variants and the competitor-price claim in Haggle.

**Test set 3 (mine): company facts, 6 searches.** Creem (creem.io/about: "Raised €7M", seed led by Inovo VC), Keenable (TechCrunch 2026-08-25, $26M), Verda (verda.com 2026-09-22: $189M Series B; dealroom headcount 100-500), Boat (YC launch page dated 2026-11-28), Lovable (TechCrunch 2026-08-12, $400M at $13.3B), Wolt (Wikipedia: founded 2014; PitchBook: acquired). 0.42-1.65 s each; the deciding fact was in the top 4 results every time. Three of six also returned a `cards.keenable.ai` company funding page.

**Test set 4 (mine): security precedents and advisories, 7 searches, 0.41-0.82 s.** The YC pages for SafeBase, Wolfia, Skypher and Stacksi came back first. "CVE-2025-55182" returned Vercel's own statement dated 2025-12-03 and an exploitation alert dated 2026-12-01. "compromised npm package ..." returned the GitHub advisory for nx, a Singapore CSA advisory on an Axios compromise and Snyk's TanStack write-up. The OpenVEX spec and JSON schema came back first for its query.

**Reported by the team, not run by me:** CISA exploited-vulnerability alerts dated 24, 27 and 30 November 2026 and GitHub/GitLab advisories dated 1-2 December 2026.

## 6. Appendix: every other idea, one line each

**Dead on CREEM's prohibited list** (llms-full.md:26674-26698)
- Paid on Proof / Live-or-Refund (sponsorship money released when the post is live; lenses A, B): paid backlinks are prohibited and paying the creator is a third-party payout. Best demo of the day otherwise.
- Ship or Pay (stake on a public deadline, the web settles; A): stakes and forfeits sit under gambling and cash-prize games; no YC precedent found.
- Web-settled bets between friends (A, C): prediction markets prohibited.
- Paid Sources / citation royalties (F, A, B, C): sources have no CREEM store; third-party payouts; the rejected toll booth seen from the other side.
- Mention Pay / affiliate autopilot (F, E): NOT dead on this list after all (see the correction in section 3a); it lost because it is a lead finder with a payout and invitations need the recommender's email.
- Query Store (sell a live web query, author gets a split; C): "operate marketplaces"; splits need verified stores; close to CREEM's own example.

**Lost on demo**
- Taken? (name clearance certificate plus watch; E): room-shouting demo, but CREEM is a checkout with two couplings and web search may not reach trademark registers. Sixth overall.
- Tender radar (D): queries were excellent in Finnish and English, but it is a sibling of the rejected grant finder and five competitors appeared in the results.
- Renewal guard (SaaS price-hike watch; D): vendor pricing pages do not fetch reliably (test set 2); near the rejected price-drop refund.
- Cited Purchase Orders (agent spends only with evidence; A): the agent can only buy what is listed on CREEM; selling there is by invitation and agent-pays is "rolling out".
- Media watch for small firms (D): name ambiguity broke it live.
- Dependency changelog / status watch (D): official pages undated or outranked by mirrors.
- Competitor price-hike poacher (B): a rival's price change cannot be triggered on stage.
- SLA autopilot / outage credits (A, B, C, D): cannot be triggered live; the merchant pays to give money back.
- Parametric "event cancelled, auto refund" (A, B, E): insurance, and cannot be shown live.
- Pay-for-performance SEO by rank (A): outcome cannot change in 90 seconds.
- Time Machine certificates and forecaster with a track record (D, F): Time Machine is early access and untested.

**Lost on "CREEM is only a checkout"**
- Buy-side savings table / "Beat my bill" (B, C): near "Owed" and price-drop refund.
- "Underpaid?" from pay-transparency job ads (B): great judge-named demo, plain paywall.
- Paid research memo per startup (A); report vending machine (C).
- Visa check with a pass (E); counterparty bankruptcy watch (D): for most names the answer is "nothing found".
- Web-spend wallet for agents (C): a meter in front of Keenable, which already reports cost.

**Too close to something rejected or to a sponsor's own example**
- Pricing Lab / pricing autopilot (A, C, D): CREEM's own example; expect several teams.
- Fresh feeds for agents / cited dataset shop (D, A): CREEM's third example and near "agent opens a store".
- Demand-driven software factory (F): its store half is "what CREEM does".
- Homepage-claims badge (E): near fact check and seller check, and would grade the sponsors' claims in front of them.
- Restock or appointment bounty (B): "watch anything" with a nicer meter.
- Pre-order refunded if the release page never appears (C): "fund the feature".
- Enrich every paying customer at the webhook; funding-round list for recruiters (B, D): lead finder.
- Product recall watch (D): compliance.

**Other**
- Licence chaser (find copies of your text, sell a licence; B, E): no reliable hit for a judge-named input; legally touchy.
- Bill negotiation, medical-bill fighting (A, B): needs accounts and phone calls; no Keenable core.
- Candidate or founder claim check (E): personal data; people-search is prohibited.
- Spare part finder, pooled gift, resale pricing (E): physical goods.
- Finnish price comparison (D): slow, and near price-drop refund.
- Pay-on-result directory submissions (B): not one loop in four hours.

## 7. Team-call inventory

One call remains, and it is the team's:

- **Which idea the team builds.** Options: (A) Who's Asking, the pick on demo; (B) Not affected, proven, the security wedge, stronger on "the problem matters" and on the team's own stated lean; (C) another shortlist row. My recommendation is A: it leads on the stage moment and on the CREEM eight-feature checklist (3 core and 7 with stretch beats, against 2 and 3). Choose B if "the problem must matter" and the team's own lean toward security outrank those two; B is the only security wedge I would build. Neither idea's kill check has been run in full.

The inventory is not empty.

## 8. What was not done

- No SELECT, Monitor, Time Machine or any CREEM call was made; every statement about them comes from the offline docs.
- No kill check in section 2 has been run except the pricing-page fetch (failed, 2 of 8) and a six-company version of the company-facts check (passed, 6 of 6).
- Coverage gaps: hallofhackss.com returned an empty shell; no TreeHacks, HackMIT, Cal Hacks or PennApps sponsor-prize winner was read; the YC directory was not browsed by batch (one W26 company read); Big Berlin Hack winners were not found by search.
- The four security precedents are search snippets, not page reads. Lens precedents tagged VERIFIED-TODAY were read by the lens agents, not by me.
- No price level is proposed for any idea; none was researched.
- Lens files with full detail: /private/tmp/claude-501/-Users-philipp--treehouse-arctic-express-hackathon-c9ed20-1-arctic-express-hackathon/b140139b-f847-4a09-a39b-d311e8db6170/scratchpad/lenses/lens-A.md through lens-G.md in the same folder (scratch space; they do not survive cleanup).
