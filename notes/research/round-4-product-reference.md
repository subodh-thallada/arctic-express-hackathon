# ROUND 4: THE PRODUCT (frontend PRD, 2026-12-03, written about 13:00 EET)

Scope, in the team's newest words: "It's only the product ... I need to know what the product looks like ... a product frontend which is easy, minimalistic, and super easy to understand." So the first part below is the whole PRD: pitch, four screens with their exact words, the 90-second click path, the content rules, five open questions. Architecture, data and API detail are left out; the backend finds them in round-3-product-research.md (round-3-product-research.md R3.11) and in the appendix after the PRD. One clash, settled by the newest message: an earlier message today asked for the activity event shape and design references in the PRD; they are in the appendix (A and B), not in the two pages. Words on screen are proposals for the builder to adjust; every number shown is a placeholder marked OPEN. Nothing was built.

## Pitch

**First to spot. Fastest to post.** Marketing that watches your market in real time, makes the post or the video the moment a trend appears, and charges only for a yes.

**The problem.** Time is the issue. A trend is worth something for hours. A startup has nobody watching its market and no agency budget, and an agency needs a brief and a week. By the time the post exists, a competitor took the moment.

**What it does**
1. **Knows your company.** Paste your website; it learns the product, the audience, the tone and the competitors.
2. **Watches the market live.** Competitors, topics and communities on the open web, and you see the agents doing it.
3. **Spots the trend and scores it.** Weak signals are declined, and you see why.
4. **Makes it at once.** A LinkedIn post, a post for X, a short video or Reel, in your voice, with the sources attached.
5. **You say yes, or it does.** Approve each one, or set limits and let it post. Only a yes costs credits.

**Why us.** Every tool read today starts from a stored library or an ad archive and bills by the month or by what it generates (round-3-product-research.md R3.2). This one starts from the web as it is this hour, shows what it refused, and charges only for what is accepted.

**In three sentences.** "Trends last hours and agencies take weeks: time is the issue. We watch your market on the live web, and the moment something moves, the post and the video are already made and waiting for your yes. We are the first to spot and the fastest to execute, and you pay only for what you accept."

## The four screens

One bar stays on top of every screen: the company name on the left, the credit balance and the mode ("Review" or "Autopilot") on the right. One solid button per screen; everything else is quiet.

### Screen 1. Start

**The one thing to understand:** I paste my website and it knows my company.

| Top to bottom | Exact words |
|---|---|
| Headline and one line | "First to spot. Fastest to post." / "Paste your website. We watch your market and make the post the moment something moves." |
| One field, one button | Placeholder "yourcompany.com" · button **"Read my site"** |
| While reading | "Reading yourcompany.com" with each page title appearing as it is read |
| The company profile (appears in place) | Heading "This is what we understood. Fix anything." Fields: "Product", "What it does", "Who it is for", "How you sound". Each shows the page it came from. |
| Competitors | "Who you are up against" as removable chips · "Add one" |
| Where you post | Handles found on the site for X and YouTube, each with "Is this you?" · for LinkedIn: "LinkedIn cannot be read from outside. Paste two of your posts so we learn your voice." |
| People (optional, folded) | "Add a person" · name, role, "Paste something they wrote" · tick: "I am this person and I agree to posts in my voice." |
| The button | **"Start watching"** |

- **Empty field:** "Not on your site. Add it."
- **Refused:** "We could not read that page. Try another page, or describe your product in two lines."
- **Error:** "We could not reach the web just now. Your address is saved. Try again."
- **Left off on purpose:** sign-up before the first result, an avatar or face step, plan choice, any second page of forms.

### Screen 2. Live: the agents at work

**The one thing to understand:** it is working for me right now, and I can see what it is looking at.

| Top to bottom | Exact words |
|---|---|
| Counter strip | "Seen 9 · Proposed 2 · Declined 7" (the real counts of the day) |
| Five lanes, one per agent | Labels "WATCHER", "VERIFIER", "WRITER", "VIDEO", "PUBLISHER". Each lane: a state dot (idle, working, waiting, done), one action line in the present tense ("Reading rocket.new/blog"), the sources as linked chips, and one plain line of why ("Needs a second source before it counts"). |
| Trends under watch | A short list. Each row: the trend in a few words, its confidence as a number that moves, a state word: "Checking", "Proposed", or "Declined: only one source". |
| The trigger moment | When a trend reaches the line: its row lights up in the one accent colour and the number stops; WRITER and VIDEO switch to working; a card slides in: "Ready: (trend title) · spotted to ready in 0:41" with the button **"Review"**. The time is the real measured one. |

- **Empty:** "Watching 6 things. Nothing has moved yet. Last check 12:41." Quiet must not look broken.
- **Declined (stays in the list, greyed):** "Declined: only one source." · "Declined: older than a week." · "Declined: it would need a real person's face." · "Declined: it would need someone else's footage."
- **Error:** "Could not check this one. Trying again." Never a silent drop.
- **Autopilot on:** the card reads "Posted: (trend title) · 1 credit" with "See it" in place of "Review".
- **Left off on purpose:** charts, raw logs, a chat box, settings, progress bars. The confidence is a number, not a bar.

### Screen 3. The proposal

**The one thing to understand:** here is the post, here is why now, one tap to say yes.

| Top to bottom | Exact words |
|---|---|
| Why now | The trend title · "Confidence 84" · "Spotted 4 minutes ago" |
| Evidence | Two to four source links with their dates. The original post, if there is one, is shown as the platform's own embed, never a copy. |
| The content | Tabs "LinkedIn", "X", "Video". The text is editable in place. The video plays; everything carries "DRAFT" until accepted. |
| Change it | Field: "Tell it what to change" (free) |
| Decide | **"Accept · 1 credit"** (the one solid button) · "Reject · free" |
| After Accept | "Accepted. 1 credit used. 11 left." · buttons "Publish to LinkedIn", "Publish to X", "Download", "Copy text" |
| After Publish | "Posted." with the public link |
| After Reject | "Why not?" chips: "Off brand" · "Not interesting" · "Wrong facts" · "Too late" → "Rejected. Nothing charged." |

- **Not enough credits:** "You need 1 credit to accept. Top up." The proposal stays a draft.
- **Refused:** "Not made: this would need someone else's footage." · "Not made: this would need a real person's face."
- **Error:** "Publishing failed. Your credit is back." · "The video did not render. Accept the post alone, or try again."
- **Where a channel cannot be posted to yet:** "Download" and "Copy and open" replace "Publish".
- **Left off on purpose:** scheduling, statistics, several versions side by side, comments.

### Screen 4. Wallet and mode

**The one thing to understand:** I only pay for a yes, and I decide whether it asks me first.

| Top to bottom | Exact words |
|---|---|
| Balance | "12 credits" |
| Plan | "(Plan name) · (N) credits each month · (N) things watched · renews (date)" · "Change plan" · **"Top up"** |
| What happened | A plain list, newest first: "+ (N) · Plan" · "− 1 · Accepted: (title)" · "+ 1 · Returned: publishing failed" · "0 · Rejected: (title)" |
| Mode | Two large choices: "Review: I approve each one" · "Autopilot: post for me inside my limits" |
| Autopilot limits | "Spend at most (N) credits a day" · channels as ticks · "Only when confidence is 80 or more" · "Today: 2 of 5 used" |

- **Empty:** "No credits yet. Looking is free. A yes needs credits."
- **Waiting:** "Waiting for payment confirmation." It updates by itself.
- **Refused:** "Payment declined. Nothing was charged." · "Autopilot needs a daily limit and one connected channel."
- **Left off on purpose:** invoices, team seats, usage charts, a pricing table (the plans live on the checkout page).

## The 90-second click path

| Time | Click | What the room sees |
|---|---|---|
| 0:00 | Screen 1: type a judge's company address, "Read my site" | The profile fills in, live |
| 0:15 | "Start watching", then switch to the prepared company | Screen 2: lanes working, "Seen 9 · Proposed 2 · Declined 7", one declined reason read aloud |
| 0:30 | The trigger: a page we watch changes | A confidence number climbs past the line, the row lights up, "Ready · spotted to ready in 0:41" |
| 0:45 | "Review" | Screen 3: the sources, the post, the video (labelled "MADE EARLIER" if it was) |
| 0:55 | "Reject · free" on a weaker one, then a judge presses "Accept · 1 credit" | "Rejected. Nothing charged." then "Accepted. 1 credit used." |
| 1:05 | "Publish to LinkedIn" | "Posted." and the real post opens |
| 1:15 | Screen 4 | The ledger lines; Autopilot switched on with its daily limit; a phone tops up with the test card and the balance rises (labelled "TEST") |
| 1:25 | | "First to spot. Fastest to post. You pay only for a yes." |

## Content rules in three lines

1. **We reuse the trend, not the file.** The timing, the format and the hook are copied; footage, music and text never are. An original is shown as the platform's own embed, with its credit.
2. **Videos are made from the customer's own uploads, stock footage or generated footage.** No real person's face or voice, unless that person uploaded it and ticked consent.
3. **Anything else is declined, and the reason is shown on screen.**

## Open questions (five)

1. **Is the video made before or after Accept?** Before: the card always has its clip, and we pay for every rejected video ($0.13 to $0.63 each at listed prices, R3.9). After: the card shows the post and a still, and the clip renders in about a minute once accepted. **Recommendation: after, since "being cheap is important"; the stage clip is made earlier and labelled.**
2. **Who presses Accept on stage: a judge, the whole room by phone vote, or Autopilot?** The room vote brings people in but needs the room's wifi and about two hours of building (appendix F). **Recommendation: a judge presses it; add the room vote only if it works by 15:00; show Autopilot as the last ten seconds.**
3. **The plan values.** How many plans, credits a month, things watched and channels in each, the top-up sizes, the credit price of a post and of a video, and whether unused credits carry over or reset. **Recommendation: carry over (CREEM's default); three plans that differ by things watched and channels; all numbers are the team's to set.**
4. **Channels today.** The team named a LinkedIn post, a video and an Instagram Reel. LinkedIn and X can be posted to today (round-3-product-research.md R3.3). Instagram publishing needs a professional account and a Meta app, and was not tested. **Recommendation: "Publish" for LinkedIn and X; "Download" plus "Copy and open" for Reels and TikTok.**
5. **The look, where the sources disagree.** The glendonC notes say no progress bars or score counts and flat panels in the newest project, while the repo decision says liquid glass (appendix B); the builder also brings the Berlin files. On screen, "yolo mode" is called "Autopilot" above. **Recommendation: flat hairline panels for the lanes, glass only for the floating "Ready" card, the confidence as a plain number, and "Autopilot" as the word.**

Settled by the rules, not a question: no downloading or re-posting of other people's videos, and no real person's face without their own upload and consent (appendix E).

**Open-call inventory.** These five questions are the calls. The team should register them; they replace round 3's ten; appendix H says what became of each. The inventory is not empty, so I have not run the empty-inventory attestation.

---

## Appendix to round 4 (for the backend and for reference; not part of the PRD above)

### A. The activity event that feeds screen 2

One event per thing an agent does, newest last, pushed to the page as a stream. The page keeps the latest event per agent for its lane and the latest per trend for the list.

```json
{
  "id": "evt_...",
  "at": "2026-12-03T12:41:07Z",
  "agent": "watcher | verifier | writer | video | publisher",
  "state": "idle | working | waiting | done | declined | error",
  "action": "Reading rocket.new/blog",
  "note": "Needs a second source before it counts",
  "sources": [{ "title": "...", "url": "https://...", "date": "2026-12-01" }],
  "trend": {
    "id": "t_...", "title": "...", "score": 72,
    "parts": { "sources": 35, "recency": 20, "movement": 10, "fit": 7 },
    "status": "watching | proposed | declined", "reason": null
  },
  "proposal_id": null,
  "label": null
}
```

- `note` is one line written for the user. It is a summary of the step, not the model's raw reasoning.
- `label` is `REPLAY` or `MADE EARLIER` when true, so the screen can say so.
- The trigger moment is the first event whose `trend.status` is `proposed`; `proposal_id` then links to screen 3.
- The lanes must show real events. A looping animation that pretends to be work would be a mock that is not labelled.

### B. Design sources, by file

From `notes/inspo/DESIGN.md` (D) and `notes/inspo/body-explained-frontend/README.md` (R). A sub-agent read the text; it did not open the 22 reference images.

**What the notes do not contain:** any description of the agent screen in many-minions or 1321 (both sections are surveys of tokens, "Code was read, never run", D:643), the videos or the post the team mentions, a lane layout, source chips, a confidence score, or a proposal page. The mapping below adapts one-line captions.

| Pattern, as named in the notes | Where | Use on our screens |
|---|---|---|
| "Agent pipeline with per-step seconds and spend; web references list" | R:13 | A lane as a step list with mono timings; the references list as source chips |
| "Checker agent trace: gate rows, scores, WITHHELD tag, mono timings" | R:12 | The verifier lane; the score beside each trend; the declined tag |
| "Calm loading state: orb, one line of status, red cancel pill" | R:10 | The action line and the one-line note in a lane |
| "Decision trace: context column, choice tree, outcome card, keyboard footer" | R:15 | The trigger moment leading to the proposal: sources, then the outcome card |
| `.glass.is-live` (selected chip, accent fill and glow) | D:66, D:76 | The trend row that reached the line |
| "Topics fill": a card "slides into the left list (fade up 6 px, 220 ms)" | D:381 | A new trend or source entering; the "Ready" card |
| "pill buttons with status dot" | R:7 | Lane headers; the proposal's actions |

**Rules for the builder (from D):** Figtree 300/400/500 with IBM Plex Mono for labels, ids and timings, "Never above 500" (D:36-39); eyebrow labels mono, uppercase (D:39); plain CSS custom properties and CSS Modules, "No Tailwind, no UI kit" (D:29-31); status colours "only for marks, never for chrome", one accent (D:48, D:54); radii 14 / 10 / 999 px, spacing 4, 8, 12, 18, 28, 34 (D:145-146); "Hairlines over shadows for tables; glass only for floating things" (D:147); motion 140 / 220 / 320 ms, enter by fading up 4 to 6 px, "Respect prefers-reduced-motion" (D:150-154); at most one solid button per step (D:207). From many-minions: panels "opaque white, hairline border, small shadow", glass off (D:666-670); one accent `#3b5bdb` (D:655). From 1321: the stop control is "the one bright red" (D:626). Repo decision D-004 (docs/DECISIONS.md:17): "liquid glass, particle visuals, Figtree + IBM Plex Mono, hand-written plain CSS".

**Clashes to settle (open question 5):** the earlier product removed progress bars and score counts (D:271), and the team now wants a moving score; D-004 says liquid glass while the newest glendonC project turned glass off. The notes hold nothing on error states or on a number that changes in place.

### C. Subscription and credits with CREEM

**The model, so that the subscription does not kill "pay only for a yes":** the plan buys the watching (how many things, how many channels, Autopilot) and grants credits each month. Credits are spent only on a yes. Unused credits carry over. Anyone can also buy a top-up pack without a plan. So the sentence on stage stays true: nothing is ever charged for a proposal that was not accepted.

| Part | CREEM | Source in notes/sponsors/docs/creem/ |
|---|---|---|
| A plan | A product with `"billing_type": "recurring"`, `"billing_period": "every-month"` and a `customerCredits` feature (`amount`, `unit_label`, `bucket_name`) | credits-usage-metering.md about :1420-1436 |
| Credits each month | CREEM grants them itself on the first payment and on every renewal ("a subscription renewal" is named as a grant source) | credits-usage-metering.md:835 |
| Unused credits | Carry over by default; `"resets_each_period": true` expires them at renewal instead | other-pages.md:7484, :7517 |
| Tiers | Separate products; the limits (things watched, channels) live in our own table keyed by product id. CREEM has no allowance field. | products.md:398 |
| Top-up pack | A one-time product with `customerCredits` into the same bucket | credits-usage-metering.md about :1452-1470 |
| Events to act on | `subscription.paid` (first payment and every renewal), `credits.granted` (carries `account_id` and `balance_after_minor_units`), `subscription.canceled` | webhooks.md:449, :1426, :548 |
| Change plan | `POST /v1/subscriptions/{id}/upgrade` with `update_behavior` | subscriptions.md:609-628 |
| Cancel, portal | `POST /v1/subscriptions/{id}/cancel`; `POST /v1/customers/billing` returns `customer_portal_link` | subscriptions.md:876; customers.md:193-205 |

- **Test mode:** nothing read restricts products, checkout, subscriptions, credits or webhooks with a test key and card `4111 1111 1111 1111`. That is no stated limit, not a stated guarantee.
- **A renewal cannot be forced in test mode:** the docs have no test clock. The shortest period is `"every-day"`, so a plan bought today renews tomorrow, after the demo. On stage: subscribe live, the wallet fills from `credits.granted`; the renewal is said aloud or shown as a replay, labelled.
- **Three mistakes to avoid:** granting twice (the product feature and our own handler); switching on the reset while top-up credits share the bucket (whether they are wiped is not in the docs: use a second bucket for packs if credits reset); activating on `subscription.active` when the docs say to use `subscription.paid`.
- **Not read:** the body field naming the target plan on upgrade; the cancel-at-period-end body; what happens to credits on cancel (the docs do not say; our rule).
- **OPEN, the team's to set:** every price, credits per plan, limits per plan, pack sizes, the credit price of a post and of a video.

### D. The company layer: what can be read, tested live

23 keyless Keenable calls today on three public company sites (the two sponsors and one known startup).

| Item | Readable through Keenable today | Otherwise the customer |
|---|---|---|
| Product, what it does, audience, tone | Yes, 3 of 3 (2 to 7 s) | |
| Pricing | Yes for 2, partly for 1 | Confirms |
| Recent blog or changelog posts with dates | Index page on 1 of 3; search with a date filter found the rest | Pastes the blog address |
| Named customers | 1 of 3 has such a page | Types them |
| Founders and team | 1 of 3 sites publishes them | Types in the people |
| X profile and recent posts with dates | Yes, 2 of 2 inspected | Confirms the handle |
| YouTube recent videos, titles, views | Yes with the right handle; a guessed handle returned a stranger's channel | Confirms the channel |
| Press coverage | Yes (0.5 s) | |
| Competitors | Not from the homepage (the list came back empty) | Accepts a searched list or names two |
| **LinkedIn company page and posts** | **No.** Keenable refuses linkedin.com without an API key; with a key it is untested. LinkedIn's own API does not let a new app read posts (reading is partner-only or needs a reviewed app; VERIFIED-TODAY for the review, FROM-MEMORY for the scope names). | Pastes posts, or uploads LinkedIn's own data export |
| What performed | Only public counts (followers, views) | |
| A person's voice | Not looked up, by design | That person pastes a sample |

**Tailoring to people, within the consent rule:** people are only those the customer types in; nobody is looked up. A founder-voice post is written from that person's own pasted sample. A face appears only from a clip that person uploaded, after a consent tick stored with its time; removing the tick removes the clip. Never a generated likeness or cloned voice. The three fields that give most of the value today: audience, tone, and past posts.

Build notes: take social handles from the links on the company's own site, never guess them; space the calls (the keyless limit is 10 a second); search with the domain, since short names collide.

### E. "Reuse their videos, download them and add our touch": what is allowed

| Action | Allowed? | Why |
|---|---|---|
| Download a creator's or competitor's video and re-edit it | **No** | TikTok terms: no extracting content "using any automated system or software that is not provided by TikTok" (section 4.5, VERIFIED-TODAY); YouTube terms forbid downloading except as the service permits (read today in German); CREEM prohibits "downloaders and rippers" and unlicensed content; the event's consent rule |
| Re-upload it with our overlay | **No** | The same, and it strips the platform's credit |
| A trending sound in a business post | **No**, unless it is in the commercial library | TikTok: "no rights are granted to make Commercial Uses of any other sounds" (VERIFIED-TODAY) |
| Copy the format and the hook with new footage | **Yes** | Formats and ideas are not protected; wording, likeness and audio are. General principle, not legal advice |
| Stitch, Duet or Remix inside the app, from the customer's own account | **Yes, by a human** | TikTok's terms name Duet and Stitch as the permitted reuse (4.9, VERIFIED-TODAY); YouTube: "Shorts made with remixed content are attributed back to the original work" (VERIFIED-TODAY). No API creates one. Instagram Remix help could not be read today (FROM-MEMORY). |
| Show the original on our proposal card | **Yes, as an embed** | TikTok oEmbed and the YouTube player are official; YouTube forbids overlays on the player (VERIFIED-TODAY); Instagram's embed is for display only |
| The customer's own footage and past posts | **Yes** | Their rights; check music and people in old clips |
| Stock footage | **Yes** | Pexels: "free to use", "Attribution is not required", no implied endorsement (VERIFIED-TODAY); Pixabay similar, no clips with logos |
| Generated footage | **Yes** | No real faces, voices or brand marks; CREEM moderation on every generation |
| A team member's face, their own upload, their consent | **Yes** | Used as shot; never swapped or altered (CREEM bars face manipulation) |

**The version that keeps the idea:** the product detects the trend and its format, shows the original as an embed with credit, writes the script for the customer's launch in that format, and builds a new video from the customer's own, stock and generated footage. Where a Stitch or Remix fits, it hands the human a one-tap step: open the original in the app, with our script ready to paste. The line for the pitch: "We reuse the trend, not the file."

### F. Additions that round it out, ranked by demo impact per build hour

Hours are a sub-agent's estimates. Two bring people in (1 and 4), one brings them in after the room (5).

| # | Addition | What the room sees | Sponsor feature | Hours (estimate) | If it fails |
|---|---|---|---|---|---|
| 1 | **The room is the approver.** A QR code; the audience votes Accept or Reject on one live proposal about this hackathon | A live tally, the card flips, one credit is debited (or "nothing charged" if rejected) | CREEM credit debit, one per proposal whatever the votes; Keenable Monitor as trigger | 2 | Fewer than three votes in 12 seconds: a judge taps |
| 2 | **The declined list as the hero strip** | "Seen 9 · Proposed 2 · Declined 7", one reason read aloud, "0 credits" beside it | Keenable results as the evidence; CREEM ledger showing no debit | 1 | Show the rehearsal run's counts, labelled with its time |
| 3 | **A stopwatch from spotted to ready** | "Time is the issue" as a number on screen. No comparison with an agency: no sourced number exists | The Monitor's webhook time | 0.5 | Time the text post only; say the clip was made earlier |
| 4 | **A judge names the company, in the questions** | Their own company as a profile and a first proposal | Keenable Fetch and Search | 1 to 1.5 | A pre-read profile, labelled; propose only, never post |
| 5 | **A referral link on every published post** | The affiliate list showing a click and a conversion | CREEM affiliates: `?ref=` links, invite by API (llms-full.md:13289, :1718, :1964) | 2 | One sentence and a screenshot. Whether commissions show in test mode is unverified; cut this first |

Parked: a backtest of the confidence score with Keenable Time Machine (the best answer to "is the score real", but it needs early access); a revenue split and a storefront (real CREEM features that nobody in the room would see happen).

**Honest read:** a sub-agent estimates these lift creativity from 8 to about 11 to 13 of 20, with the larger gain in the demo score. It stays an AI social-content tool in a crowded field; the additions change how it is shown and charged, not what it is.

**Three questions a judge will ask, with the answer to have ready**
- "One more AI content tool. Why does it survive?" → "We do not compete on generation. The customer pays only for what they accept, every proposal carries its sources, and every refusal is shown."
- "Who pays for the rejected ones?" → "A text proposal costs us about two cents and we carry it. The accept rate is not measured yet, so the margin is open." (This depends on open question 1.)
- "Is the confidence score more than a made-up number?" → "It is a visible sum of four inputs with their links on the card. It is not yet validated against outcomes; a Time Machine backtest is how we would do that."

### G. The loop as requirements

Numbered `REQ-nn` so they do not collide with the repo's own register; enter them there before code cites them. MUST = needed for the 18:00 demo. LATER = part of the product, not today. Each is written so a test or a look at the screen settles it.

| Id | Requirement | Today |
|---|---|---|
| **Company layer** | | |
| REQ-01 | Given a website URL, the profile fields (product name, what it does, audience, tone) are filled with no further input, each editable, each showing the page it came from. | MUST |
| REQ-02 | Three to five competitors are suggested with links; the user can remove one or add one by URL. | MUST |
| REQ-03 | A person can be added with name, role, a pasted writing sample and a consent tick with its time; a post can be written in that person's voice only when the tick is set. | LATER |
| REQ-04 | The customer can upload a demo clip or a screenshot; videos use it after the hook. | LATER |
| **Watching** | | |
| REQ-05 | Each confirmed competitor and topic creates one Keenable Monitor; its id and secret are stored; the watch list shows the last check and the last find. | MUST |
| REQ-06 | A webhook with a wrong signature is rejected and changes nothing; a valid one is answered within the time limit and processed after. | MUST |
| REQ-07 | For every event the product runs one search for an independent second source and one fresh read of the page, and takes the date from the page text. | MUST |
| **Scoring** | | |
| REQ-08 | Every signal gets a confidence score from four parts (sources, recency, movement, fit), shown with its parts; a fixed fixture gives a fixed number. | MUST |
| REQ-09 | A signal with one source, no date, a past deadline, a moderation denial, or a need for someone else's footage or a real person's face is declined, and the reason is shown in the feed. | MUST |
| REQ-10 | The feed shows a count for today: seen, proposed, declined, with the reasons. | MUST |
| **Making** | | |
| REQ-11 | A proposed signal produces a post in one variant per chosen channel, in the company's tone, with the source link kept beside it. | MUST |
| REQ-12 | A video prompt passes CREEM moderation before any generation; the generation is submitted to Higgsfield and the returned request id is shown; if no clip arrives in time a stored clip is shown and labelled. | MUST |
| REQ-13 | No output contains third-party footage, music or copied text; a prompt asking for a real person's likeness is refused unless that person's consent and own upload are on file. | MUST |
| REQ-14 | Edits by instruction ("shorter", "less salesy") rewrite the draft and cost nothing. | LATER |
| **Review** | | |
| REQ-15 | Accept debits the price once; a second click changes nothing. Reject debits nothing and stores one reason. | MUST |
| REQ-16 | Accept with too few credits opens the top-up and leaves the proposal a draft. | MUST |
| REQ-17 | A failure after the debit (publish or render) reverses it, and the ledger shows both lines. | MUST |
| REQ-18 | The mode switch exists with a daily credit cap and a channel list; in yolo mode a proposal at or above the posting score is accepted and published without a click, and one that would pass the cap is held for a human. | MUST for the switch and the cap check; the on-stage auto-post depends on open question 4 |
| **Publishing** | | |
| REQ-19 | On one channel an accepted proposal is really posted and its public link returns to the card; on every channel a prepared "copy and open" link exists. | MUST |
| REQ-20 | Posts made in yolo mode carry the platform's AI-generated label where the platform offers one. | LATER |
| **Money** | | |
| REQ-21 | A top-up through CREEM checkout raises the balance only after the signed webhook, never from the redirect. | MUST |
| REQ-22 | Subscribing to a plan through CREEM checkout grants that plan's credits, and the wallet shows the plan and its limits. | MUST |
| REQ-23 | A renewal grants the plan's credits again exactly once; cancelling keeps the remaining credits as the plan rule says. | LATER (shown by a replayed renewal event, labelled) |
| REQ-24 | The wallet shows the balance and one ledger line for every grant, debit and reversal. | MUST |
| **Honesty** | | |
| REQ-25 | Everything replayed, pre-rendered or in test mode carries a visible label (REPLAY, MADE EARLIER, TEST) at the size of the thing it labels. | MUST |

### H. Decisions made by the team, and what became of round 3's ten questions

| Decision | The words |
|---|---|
| The product is an AI marketing agency for startups | "it is an AI agency that never sleeps and reacts in real time"; "Our verdict would be like an AI agency" |
| The promise is speed | "we are the fastest to execute and the first to spot trends, since time is the issue" |
| Pay only for what is accepted | "only pay for what is nice"; "pay only for what is accepted" |
| Two review modes | "you could have yolo mode, or a human in the loop that accepts"; "with human or non-human review, we accept it and pass the post" |
| Outputs | "creates a video, an IG Reel, or a LinkedIn post" |
| Video through Higgsfield | "uses Higgsfield to build the videos" |
| A confidence score | "detect a trend with a confidence score" |
| A subscription base | "We should use this to create a subscription base" |
| The company layer comes first | "The company layer would be very important, to have all the information at the beginning" |
| Cheap | "Being cheap is important" |
| Yorby as the reference | "kind of like Yorby but the database is live" |

**Two clashes, settled by the newest words.** (1) The team earlier chose pay per use and "pay only for a yes"; the newest words ask for a subscription base. Appendix C keeps both: the plan grants credits, and credits are only spent on a yes. (2) "Reuse videos from them, download them" cannot be built as said; appendix E gives the version that can.

**On "the database for hashtags".** Keenable reads the public web. Hashtag counts inside TikTok or Instagram were not readable in any test today (untested directly; scored lists on Reddit, Hacker News and Product Hunt were readable in round 2). So "the database" today is our own stored readings plus those public lists; hashtag volume is unproven.

**Round 3's ten questions:** 1 and 2 are now question 1. 3 and 6 are now question 2. 4 (which trend) is taken as: a competitor move with a date for the stage. 5 is now question 4. 7 is answered: subscription, yes; its values are question 3. 8: extras are tried after a ten-minute test in a claimed store; affiliates are addition 5. 9: taken as a default, the Moderation API is called before every video generation. 10: the lead line is answered ("first to spot, fastest to execute"); the team keeps "like an AI agency", and CREEM's restriction on marketing services remains a point a CREEM judge may raise.

### I. Goals, users, modes and Keenable use (kept from the first long draft of this PRD)

**Goals for the 18:00 demo:** one loop works end to end on stage (a trigger from the web, a scored proposal with evidence, Accept, a credit debit, one real post or a ready share link); both sponsor tools carry it (remove Keenable and nothing is spotted; remove CREEM and nothing can be accepted); the room sees what was declined and why; everything stored, replayed or in test mode is labelled.

**Non-goals for today:** all channels; live video rendering inside 90 seconds; reading private accounts; statistics on how posts performed, team seats, scheduling; real revenue.

**Users:** the buyer and first user is a founder or the one marketing person at a startup of 2 to 30 people, with no agency and no time to watch competitors. Later: a freelance marketer or small agency running several companies, who is also the natural affiliate. Not the user: large brands with legal review, and anyone wanting views or followers sold to them (CREEM prohibits selling engagement).

**The two review modes**

| | Review (human in the loop, the default) | Autopilot (the team's "yolo mode") |
|---|---|---|
| Who says yes | A person, per proposal | The owner, in advance, inside limits |
| Limits | None needed | Daily credit limit; channels; kinds of trend; video on or off |
| Confidence needed | 50 to be proposed | 80 to be posted; 50 to 79 waits for a person |
| Charged | One debit per Accept | One debit per post it publishes |
| Outside the limits | Not applicable | Waits for a person |
| Afterwards | Not applicable | Each post is listed with its evidence and can be taken down from its card |

"Pay only for a yes" holds in both: in Autopilot the yes is the standing rule the owner wrote, and the daily limit is the most a day can cost. The numbers 50 and 80 are starting values, not calibrated (round-3-product-research.md R3.8).

**Keenable use**

| Feature | Job in the product | Without it |
|---|---|---|
| Fetch | Reads the customer's site into the company profile; re-reads a page before a claim is used; takes the date from the text | No company profile; no check of a claim |
| Search | Finds competitors; finds the independent second source for every signal; the live call a judge sees | No confidence score |
| Monitors | The trigger: one per thing watched, signed webhook, plus the run-now call for the stage | Nothing is spotted |
| SELECT | The competitor table (a source per cell): the "live database". Stretch; untested; never inside the 90 seconds | The table is typed by hand |
| Time Machine | "What did this page say a month ago"; a backtest of the score. Early access only | Nothing breaks |

**The confidence score** is defined in round-3-product-research.md R3.8 and unchanged: sources (up to 40), recency (up to 30), movement (up to 20), fit (up to 10); hard stops override the number.

### J. Not done in round 4

- Nothing was built, run or timed; no account, key, post or video was made. Keenable was called keyless only.
- The glendonC reference images, the videos and the post the team mentions were not seen; the builder's Berlin design files were not read.
- Help pages for TikTok Duet and Stitch, Instagram Remix, X quote posts and LinkedIn reposts could not be read today; those lines are from memory.
- Instagram publishing was not researched beyond one line of Meta's docs.
- In the CREEM docs, the upgrade body, the cancel body and what happens to credits on cancel were not read; whether a renewal can be shown live was checked and it cannot.
- LinkedIn through Keenable with an API key was not tested.
- The words on the screens are proposals, not tested with any user. Every number on them is a placeholder.

---
