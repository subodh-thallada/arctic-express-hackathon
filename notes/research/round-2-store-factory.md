# ROUND 2: the store-factory direction (2026-12-03, written about 12:05 EET)

What this is: a second swarm of seven lens agents on the team's new direction, ending in its sharpest statement: "anyone can pay if they can track their competition and taste, and only pay for what is nice. And if something comes in real time, then it creates on the spot and proposes to sell. Because the problem is execution speed and knowing what people like." Round 1 is unchanged below. Tags as in round 1; anything not tagged VERIFIED-TODAY is unverified. No CREEM, Higgsfield or Keenable SELECT/Monitor call was made by anyone.

Clash to name: this direction reopens three things the team rejected earlier ("the game facotry had no usescase"; paste repo to store, "that is only what CREEM does"; the demand-driven software factory). The newest instruction wins, so it is weighed as live. What changed is who buys: in the version below the customer already sells and already has an audience, which is the one thing every earlier factory lacked.

## R2.1 Round 2 pick

**Spot: for someone who already sells a niche newsletter or data product. It watches their competitors and their topic; the moment something moves it makes the next edition (a sourced, dated table with every row checked against its page), puts it on a shop page, and proposes it. They pay only for the proposals they accept.**

First customer: a solo publisher who sells to SaaS and no-code builders. First product: a "shutdown edition": which tools announced a shutdown or retirement date, when, how to export, where to go. Lens 1 found six dated shutdowns or retirements in one run today (Rocket on 31 December 2026 in five results; Pulley on 8 December; Okto Wallet on 22 December), so the first edition exists as of this morning.

**Demo script (90 seconds)**

| Time | On screen | Live or not |
|---|---|---|
| 0:00-0:10 | The publisher's desk: topics and competitors watched, credit balance, yesterday's cards. "She sells a newsletter. Her problem is speed and knowing what her readers want." | Stored state |
| 0:10-0:18 | A trigger arrives. "This is a replay of a Monitor event from this morning; Monitors run every ten minutes." A live Keenable search beside it shows the same news, dated, in under a second. | Trigger replayed, said aloud; search live |
| **0:18-0:40 ★ THE MOMENT** | **The proposal card builds. Left: the dated sources. Middle: the finished edition, watermarked DRAFT: a table of tool, shutdown date, export path, alternative, one source per row; one row turns red and is dropped because its page no longer says that. Right: price, "Accept and publish", "Reject".** | Search and row re-check live; table live if rehearsal timing allows, otherwise stored and said so |
| 0:40-0:48 | A second, weaker card is rejected: the balance does not move. A third shows "one source only: not proposed". | Live |
| 0:48-1:02 | A judge presses Accept. One credit is debited (idempotent on the proposal id), a licence key is issued, the watermark goes, a CREEM product with the file is created by API, the shop page is live with a QR code. | Live |
| 1:02-1:22 | A teammate's phone buys the edition with the test card. Signed `checkout.completed`; the reader's key; the desk shows "spent: 1 credit; earned: TEST". | Live |
| 1:22-1:30 | "Speed is ours. Taste stays hers." | |

An 8-second teaser clip can sit on the card, pre-generated, labelled as such. It is not needed for the loop and earns no integration points (R2.6).

## R2.2 Top 3 specific versions

Same columns as round 1. Ranked by demo, then both tools central, then sellability.

| # | Version | Problem | Demo moment | Keenable role | CREEM role | Who pays, unit | Precedent (URL + tag) | Biggest risk | The one check that kills it |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Spot, shutdown edition** for a niche newsletter or data seller | Sellers lose to whoever publishes first, and guess what readers want | Proposal card with evidence, the checked table and Accept; a judge presses Accept | Monitor on competitors and topic searches (trigger, replayed on stage), Search (tested today), Fetch re-check per row, SELECT for the table (untested) | Credits debited on Accept; licence key as export ticket; product and file created by API; reader checkout and webhook; subscription per edition as a stretch | The seller, per accepted proposal; their readers pay them | Gumroad sellers of updated datasets: $99 weekly CSV, $259 monthly-updated database with 54 ratings https://thebigdeal.gumroad.com/l/bQSRD VERIFIED-TODAY (lens 2); Intel Marketplace, 1st at the Nevermined hackathon, sold briefs per request (notes/past-winners.md, REPO-NOTE); Light Anchor YC Fall 2026 https://ycombinator.com/companies/light-anchor and Amboras YC Spring 2026 https://ycombinator.com/companies/amboras VERIFIED-TODAY for "agents run the store" (physical goods, not this) | Sits next to two sponsor slides (Keenable "Tables for sale" and "finds what people are looking for, then opens a product for it"); no evidence a seller would pay us | Time trigger-to-card with the table made live: if it cannot finish in about 25 seconds the moment is a stored card, and the demo loses to round 1 |
| 2 | **Spot, deadline edition** for an accountant or adviser who sells to small firms | Rules with a date; clients ask "what do I have to do by 1 January" | Card with rule, date, who is in scope, one source per cell; calendar file opens on a phone | Same, plus Monitor on regulator pages | Same, plus subscription for updates when a rule moves | The adviser, per accepted edition | Found today: UK subscription-contract rules and German e-invoicing duty from 1 January 2027, three to four sources each (lens 1, SNIPPET); a Payhip EU AI Act kit at EUR 49 (lens 3, SNIPPET) | Reads as legal advice; "services of any kind" are restricted (llms-full.md:26705); nobody in the room can check the content | Find one rule with a date in the next 90 days and no free official checklist; if the regulator publishes one, dead |
| 3 | **Spot, breaking-change pack** for a seller of developer assets | A library ships a breaking release; the seller's kit and its buyers' agents are wrong overnight | Split terminal: the same coding agent fails the task without the pack and passes with it | Monitor on release notes; Fetch for the changelog | Licence key per version; subscription for updates; file delivery | The asset seller, per accepted pack | Coding-agent skill packs sell at $16 (250 sales shown) to $97 on Gumroad https://frmwrkd.gumroad.com/l/SkillPack VERIFIED-TODAY (lens 2); n8n v3 default since 1 December, WP-CLI 3.0 (lens 1, SNIPPET) | Nobody was found paying for a migration guide or codemod (2 Gumroad results for "codemod"); free official guides appear the same day | Run a stock coding agent with only the official guide: if it passes without the pack, dead |

The earlier leading shape, **demand to generated video to a pre-order storefront**, is not in the top 3. Reasons: it has no named buyer; CREEM's docs are silent on charging for something undelivered and the two nearest lines point against it (R2.5); the video comes from a non-sponsor; and it is the closest of all versions to the sponsor's own slide. Its safe form is a free ticket with a licence key, which measures interest and not payment.

## R2.3 Which digital products need realtime demand and tracking (lens 2, prices read on the marketplaces today)

Ranked by "needs realtime demand and tracking most". Gumroad prices come from its search endpoint and product page data; rating counts are not sales counts. Etsy, PromptBase and the Notion marketplace could not be read.

| Rank | Type | How fast it goes stale without the web | Keenable features; breaks without them? | Who buys; price read today | Agent makes it in | How CREEM sells it | Demo strength |
|---|---|---|---|---|---|---|---|
| 1 | **Tracked sourced dataset** ("who got funded, shut down, changed price this week") | Days: the value is the newest rows | SELECT core, Monitors, Fetch row check, Time Machine for "what changed". Breaks | Agencies, founders, analysts. $99 weekly CSV; $259 monthly-updated database (54 ratings); $199 investor map (10 sales shown) | 1-3 minutes (untested) | Subscription per update, or credits per row | Strong: a table fills, a failing row turns red |
| 2 | **Deadline calendar** (ICS feed) | Hours to days: one moved date makes it wrong | Monitors core, SELECT, Fetch. Breaks | Buyer unproven: no standalone paid deadline feed found | 1-2 minutes | Subscription, licence key guarding the feed | Strong: a page changes, the event moves |
| 3 | **Newspaper or daily brief** (incl. current-events worksheets) | Hours to a week | Search, Fetch, Monitors. Breaks | Niche readers; teachers. $17 daily market data (16 ratings); $3-5 worksheets on TeachersPayTeachers | 2-4 minutes | Subscription per issue | Medium: looks like the sponsor's example |
| 4 | **Switch or migration guide** | Weeks | Monitors as trigger, Fetch. Breaks | Developers; no seller or price found | About 5 minutes | One-time, licence key | Strong test, no buyer |
| 5 | **Coding-agent skill or rules file** | Weeks to months | Fetch, Monitors on releases. Degrades | $16 (250 sales shown), $47, $49, $97 | 3-5 minutes | Licence key plus update subscription | Medium to strong |
| 6 | **Magazine** | Monthly; buyers pay for voice | Helps; does not break | $29.90 per issue (5-7 ratings) | 5 minutes or more | Subscription per issue | Looks good; proves nothing about the web |
| 7 | **Slide deck** | Templates never; data decks in weeks | None for templates | GBP 25-26 templates (2-13 ratings) | 2-5 minutes | One-time | Looks good; no web needed |
| 8 | **AI video** | Never | None beyond picking a topic | What sells is tooling to make video ($32-97), not finished videos; no price found for a finished AI video | Minutes per clip; can fail live | Credits per video | Looks strong, risky, unrelated to fresh data |
| 9 | **Animation or asset pack** | Never | None | Craft tools at $2-52 | Not in minutes at a paid quality | One-time | No web needed |

**The one type the pick should use: the tracked, sourced dataset sold as a recurring edition.** It is the only type where people already pay for freshness (sellers put "updated weekly" in the title), every cell can be tested against a live page, and it is worth nothing the week tracking stops. Magazines, slides, animation and AI video look better and do not need Keenable at all. Caveat: "sell sourced tables on your storefront" is Keenable's own deck idea 3, so the type is not ours; the customer and the pay-on-accept loop are.

## R2.4 The pay-only-for-what-is-nice mechanic

- **In CREEM terms:** the seller tops up a credit wallet through checkout. Nothing is debited when a proposal is made. Accept debits one credit with the proposal id as idempotency key (credits-usage-metering.md:462); Reject debits nothing. If an accepted edition later fails its own row check, the debit is reversed (`reverse`, :487). This is allowed because the seller only ever pays us for our own output and the credits cannot leave our product (the prohibited line is about balances redeemable for cash, llms-full.md:26687).
- **What stops reject-and-use:** the preview is watermarked DRAFT and cannot be exported; the licence key issued on Accept is the export ticket; the CREEM product, file and checkout link are created only on Accept, so a rejected proposal has nothing to sell from. The watermark and export gate are our code, not CREEM features. What it does not stop: the seller can read a rejected card and write the edition by hand. Say that if asked.
- **Precedent for the mechanic:** Intercom Fin charges $0.99 per resolution and nothing when the customer asks for a human or gets no answer https://www.intercom.com/help/en/articles/8205718-fin-ai-agent-pricing VERIFIED-TODAY; 99designs contests, where the client selects one design to own and rights pass only for that one https://en.99designs.de/how-it-works VERIFIED-TODAY; watermarked preview then pay to download on stock sites, FROM-MEMORY. For "watch competitors, then create": GetCrux turns competitor ads and reviews into new ad creatives https://www.ycombinator.com/launches/O5K-getcrux-ai-creative-strategist-to-launch-winning-ads VERIFIED-TODAY (YC launch page; batch not stated). No page read today showed the whole chain ending in a sellable product plus shop.
- **What sellers already pay for tracking (prices read today):** eRank $5.99-29.99 a month, EverBee $24.99-69, Alura $7.99-29.99, Exploding Topics $39-249, SparkToro $150-600. These inform the seller and stop there.
- **A rule that may bite:** "Generative AI products, including ... text-to-image and text-to-video generation tools must integrate Customer Credits and the Moderation API" (llms-full.md:26709), and the moderation duty covers image and video only, not text (:26768). A text-and-table product is outside it; putting generated video in the product may put the store inside it. Ask the CREEM desk.

## R2.5 What is sold, and the shop per idea (CREEM rules, lens 4, doc lines in notes/sponsors/docs/creem/)

- **A finished digital product: allowed.** "eBooks, PDFs, Design assets, Photos, Audio, Video" are named (llms-full.md:26652-26660). CREEM delivers the file itself: `POST /v1/files`, then a `file` feature on the product; buyers get it through the receipt and portal. Our own synthesis with citations only: resold or copied content is prohibited (:26677), tables of people are prohibited (:26690).
- **A refundable pre-order for something unbuilt: the docs are silent.** No "pre-order", "crowdfunding" or "deposit" text exists. The nearest lines point against it: goods must be "fulfilled through Creem" (:26652) and charging where "no product exists" is prohibited for donations (:26676). Refunds are full only, fees stay charged, and a chargeback costs 25 USD/EUR. Documented alternatives that deliver something today: a price-0 product with a licence key as a ticket, or pay-what-you-want.
- **The validated idea plus store sold to a founder:** the claim token hands a sandbox store to whoever holds it (test-mode-sandbox.md:299), but selling it is not described and "account resale" is prohibited (:26675). Only test data transfers.
- **A shop per idea.** Storefronts are a dashboard switch with no API; products created by API appear on it automatically (llms-full.md:18883). Three ways, in order of preference:
  1. One claimed store, one product per proposal, our own page per product with the checkout link or embed; the CREEM storefront is the index of everything published. Works in test mode by the docs; the storefront toggle in test mode is unknown.
  2. One product per proposal with only CREEM's hosted checkout link. Works, plain.
  3. One sandbox store per idea. Do not build: the docs say "Use one sandbox per project ... Don't create a new one on every run" (test-mode-sandbox.md:306), unclaimed stores send buyers no receipts (:309), and each needs a human claim to show a storefront.
- **Test mode today (PR 1 notes):** credits, subscriptions, licence keys, CLI and MCP usable; revenue splits, affiliates and storefronts unknown. One act settles the three unknowns: create a sandbox, claim it, try `creem splits create`, `creem affiliates list` and the storefront switch.

## R2.6 Higgsfield (lens 6)

- **API:** exists and is self-serve; asynchronous with polling or webhook; Python and TypeScript SDKs; 20 concurrent requests per key. https://docs.higgsfield.ai/ and https://higgsfield.ai/higgsfield-api VERIFIED-TODAY. No sign-up was attempted. Text-to-video endpoint paths are in the Console, not the public docs.
- **Generation time:** stated nowhere. Must be measured with one real call before it is promised on stage.
- **Cost:** pay per second from a prepaid balance, $0.025 (MiniMax H3 Lite) to $0.2057 (Cinema Studio 4.0) per second of video as listed today; a 5-second clip is about $0.13 to $1.03 (derived). A $15 starting balance needs a business email and a card.
- **On stage:** pre-generate, download (outputs are deleted after seven days) and self-host; show a live submit returning a request id, then the stored clip. fal.ai lists the same model families as a fallback (catalog read today; prices not read).
- **Sponsor link:** none found. It is not on the partner list in notes/HACKATHON.md, so video earns demo points, not integration points.

## R2.7 What the live Keenable tests returned (round 2)

**Lens 1: 28 keyless searches on demand signals, all HTTP 200, no 429, median 0.95 s (three over 2.5 s).** Finds are from snippets; no source page was opened.

| Signal family | Detectable today | Best find today | Would a product from it be bought today |
|---|---|---|---|
| Shutdowns with a hard date | Yes | Rocket (rocket.new) shuts down 31 December 2026, five results in one query; Pulley 8 December; Okto Wallet 22 December; Start Page 2 February 2027 | Most plausible: paying users before the date |
| Rules taking effect soon | Yes | UK subscription-contract rules and German e-invoicing duty from 1 January 2027; Finland's 2027 withholding rates gazetted 30 November | Plausible; reads as legal advice |
| Releases and breaking changes | Yes, most reliable | n8n v3 default since 1 December; X Account Activity API ends 1 January 2027; Next.js security release on 15 December | Weak: free guides appear the same day |
| Events this week | Yes | Aurora storm watch 2-4 December, Kp 4.7 expected Friday; Helsinki Christmas market hours | Unlikely: the same free sites and apps |
| Price rises | Partly | JetBrains about +9% on 1 February 2027 | No product follows |
| Explicit requests ("is there a template for", "willing to pay") | **No** | `site:reddit.com` and `site:news.ycombinator.com` return fresh threads from those sites, but no phrasing surfaced a person asking; results were sellers and articles about mining Reddit | Not testable |
| Seasonal and viral (planners, printables, TikTok formats) | Only as supply | Five of eight planner results were free | No |

Two facts that shape the build: Keenable can detect things that happened (a shutdown, a rule, a release) but not people asking for something, so "demand" has to mean an event with a date, not a request. And stale pages come back with fresh dates (a June 2026 notice dated 1 December), so the deadline must be parsed from the text and only future dates kept.

**Lens 7: what "taste" and "competition" can be read today. 13 searches and 11 fetch-with-prompt calls, one run each, not cross-checked in a browser.**

| Signal | Readable through Keenable today | What came back | Is it a measure of liking |
|---|---|---|---|
| A competitor newsletter's new issues | Yes | `site:` plus a 7-day filter returned 5 dated issues of one Substack-hosted publication and 6 fresh AI-newsletter issues with issue numbers (0.6-0.8 s) | No: it shows what exists |
| A template seller's new products | Weak | The seller's own site with a date filter returned 0; Gumroad pages are indexed but the date field cannot tell new from old | No |
| Reddit, top of the week in a subreddit | Yes (6.8 s) | 8 posts with points and comments (257/112 down to 122/23); all 8 were complaints about the same product's limits and pricing | Yes, this week |
| Hacker News front page | Yes (6.8 s) | 8 stories with points and comment counts | Yes, this week |
| Product Hunt weekly leaderboard | Yes (2.3 s) | 8 launches with upvote counts (order not strictly descending: treat as approximate) | Yes, this week |
| GitHub stars | Yes, in the search snippet | "Stars: 41,198 · Forks: 3,562" | Yes, cumulative |
| Etsy review counts | Partly | Counts in snippets and on a market page (163, 770, 1.6k ...); one listing gave three praises and three complaints; "Bestseller" badges were not read; one rating disagreed between snippet and fetch | Yes, a lower bound on purchases, cumulative |
| Gumroad bestseller page, ratings, sales counts | No | "page content does not contain price information"; a product page gave only price and seller-picked testimonials | Not readable |
| Notion marketplace | No (15 s) | Nothing | Not readable |
| "Is there a template for" asks | Noisy | Reddit 1 of 6 on topic; Hacker News returned real "wish existed" threads | One person's wish, not a purchase |

What cannot be measured from the open web at all: a seller's sales and revenue, newsletter subscriber and open rates, likes behind logins, and any change over time unless we store the first reading ourselves. So "taste" can honestly mean "what this audience scored highest this week" (Reddit, Hacker News, Product Hunt), never "what sells". The readings support the newsletter publisher as first customer: competitor issues are the cleanest move to detect, and a subreddit's top-of-week list is the audience speaking with a score attached. The template seller is the weakest archetype.

## R2.8 Precedent, and the evidence against

- **For "agents run the store":** Light Anchor (YC Fall 2026) and Amboras (YC Spring 2026), VERIFIED-TODAY; both physical or general commerce. No YC company was found whose agent picks a trend and makes the digital product.
- **For selling fresh information:** Intel Marketplace (hackathon winner, REPO-NOTE); Whop's fastest sellers are sports picks and trading signals (Sacra, VERIFIED-TODAY); Exploding Topics sells the trend signal at $39 / $99 / $249 a month (VERIFIED-TODAY); Spate, YC Summer 2018, trend prediction (VERIFIED-TODAY).
- **For demand tests:** Prelaunch.com charges the founder $279 to $1,399 a month (VERIFIED-TODAY). The Dropbox video and Buffer pricing-page stories were not confirmed against a primary source today.
- **Against:** three public experiments of exactly "agent makes products, lists them, waits": $0 after 12 days, $0 after 2 days, and 146 products with no sales figure (all VERIFIED-TODAY, dev.to posts). Etsy banned bot-made listings and AI-written functional guides on 22 October 2026 (VERIFIED-TODAY). The one agent that sold a digital product to humans (a $29 PDF) had an operator with an audience (audience is FROM-MEMORY). The pattern: production is solved, distribution is not; a store opened at 17:00 with no audience shows no sale at 18:00.

## R2.9 Honest verdict: does this beat "Who's Asking"?

**Not as a direction; narrowly not as the specific version above either.**

- The generic factory (trend, product, store, checkout) is the sponsor's worked example in three API calls. Other teams will show it, and this team's own history rejected it three times.
- Spot is the one version that answers "nobody pays for factory output", because the customer already has readers and pays only on Accept. It uses more of both tools than Who's Asking: Monitors, Search and a per-row re-check on the Keenable side; credits, licence keys, products and files by API, and a reader checkout on the CREEM side (four in the core loop against three). It also matches CREEM's "extra points" slide (agent opens the store, licence keys as tickets) better than Who's Asking does.
- It loses on three counts. Reliability: its trigger is a replay and its clip is pre-rendered, while in Who's Asking the judge types any company and everything on screen is live. Originality: its product type and its loop each sit on a sponsor slide. Size: it has more parts to build by 16:30 (watcher, table maker, row check, card, credits, product and file creation, shop page).
- It would move ahead if two things are shown before building starts: trigger-to-card runs live in about 25 seconds with the table made on the spot, and a claimed test store confirms the storefront (and ideally affiliates) in test mode.

My recommendation stands at Who's Asking by a small margin. If the team wants the store direction, build Spot's shutdown edition and nothing broader, and put the refusals ("one source only: not proposed") on stage.

## R2.10 Team-call inventory (unchanged in kind)

One call, the team's: **which idea the team builds.** Options now: (A) Who's Asking; (B) Not affected, proven; (D) Spot, shutdown edition; (C) another row from either round. The inventory is not empty.

## R2.11 Not done in round 2

- Nothing was timed: table generation, trigger-to-card, Higgsfield generation and agent runs are all unmeasured.
- No sandbox was created or claimed, so splits, affiliates and the storefront switch in test mode remain unknown.
- No source page behind lens 1's finds was opened; the shutdown dates are from search snippets.
- Etsy, PromptBase and the Notion marketplace could not be read; KDP and print-on-demand tools were skipped.
- Whether a newsletter or data seller would pay per accepted proposal was not tested with any seller.
- "The moment something moves" was not tested: nobody read one competitor set twice, 24 hours apart, to see whether the difference is real.

