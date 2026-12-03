# Arctic Express Hackathon (NS27)

> ## 📌 What makes an idea a no-brainer (Philipp, 2026-12-02; how Diaphana won Big Berlin Hack)
> 1. **A problem everybody faces.** No niche; understood in seconds.
> 2. **A no-brainer solution that works in the demo, with a polished, clean UI.**
> 3. **Tailored a little to the judges' opinions.**
>
> "It's not that hard." Check every idea against these three before the rubric.

> ## 📌 The rubric: check every idea and every hour of work against this
> 100 points, 20 each (VERIFIED, Resources tab):
> 1. **Technical execution**: does it work, is the code solid?
> 2. **CREEM + Keenable integration**: are both tools central? (remove either one: does the product break?)
> 3. **Business logic**: would someone pay, does the pricing make sense?
> 4. **Creativity**: how original is the idea?
> 5. **Demo**: does it run?

Owner topic: the event itself: format, schedule, tracks, rules, judging, partners, judge names.
Judge and sponsor deep-dives (LinkedIn, past judging, taste) go in their own notes when written.

Source: https://iterate.inc/arctic-express-hackathon (HOME, JUDGES & MENTORS, RESOURCES, BUZZ, PROJECTS tabs),
first read in Chrome on 2026-12-02, re-read headless on 2026-12-03 ~10:50 EET (see "Re-check 2026-12-03" at the end).
Everything below is VERIFIED from that page unless marked. TEAMS and JUDGING SCHEDULE were not readable on 2026-12-03.
Organised by NS27 x Iterate x Aaltoes. Discord: https://discord.com/invite/t96yNjetu (team match) and https://discord.gg/yFFDfuJAf (the Resources tab's event link). Wifi: aalto open.

## Our goal: top 40 (team First Light)

40 seats ≈ 10–13 teams of ~50, about the top 20%. Path: top 2 of our 8-team room at 18:15 (6 rooms) → one of 12
stage finalists at 20:00 → top 40 announced 21:00. Only the main track (CREEM + Keenable, 5×20 points) counts.
Side challenges (Boat, Verda) do not help qualification.

### Minimum to make the top 40 (written 2026-12-02; the rules above are VERIFIED, the bar is inferred)

The 40 places are people, not teams: about 10–13 teams. In practice we need to finish **top 2 of the ~8 teams
in our room**, which puts us roughly in the top 20%. Rooms are 18:15. Half-working is not enough.

**Pass/fail gates (miss one and we are out):**
1. Submitted by **18:00**: a 2-minute demo video on YouTube, a short description and a public GitHub repo.
2. The repo has **no commits before the event** (start a fresh repo on the day). Open-source libraries, APIs and models used are credited.
3. **CREEM and Keenable are both used**, and each is central. Either one bolted on loses the integration 20 and probably the room.
4. The 3-person team is present for the whole event.

**Minimum to finish top 2 of 8:**
- **One loop that works live, end to end, every time** (demo and technical execution are 40 of 100 points). Use one path, not many features:
  a Keenable query whose result is visible → a decision → a CREEM test-mode checkout → a signed webhook → something unlocks on screen.
- **A one-sentence pitch with a buyer and a price** ("X for Y, €Z per unit via CREEM"). Business logic is 20 points and the cheapest to earn.
- **A rehearsed 1:30 pitch**: about 20 s problem and buyer, 60 s live demo, 10 s price and ask. Have answers ready for "why not Stripe", "what does Keenable add", "what is stubbed".
- **Honesty**: say what is mocked, and use no invented numbers.

**What we can skip for the top 40:** traction (scores 0), side challenges, polish beyond the demo path,
more than one niche, scale claims. Creativity is 20 points, but a clean working loop beats a clever broken one.

**Time plan (dev 09:30–18:00):** the CREEM checkout and webhook plus a Keenable call working by about 12:00. The full loop by about 15:00.
Freeze at 16:30. Record the video by 17:15, then submit, with a buffer before 18:00.

## Shape

- 200 hackers, teams of 3–4 (minimum 3), 18+, in person for the whole event.
- Day 1, Thu 3 Dec: Ground Hack at Startup Sauna (Puumiehenkuja 5, Espoo). Top 40 announced at 21:00.
- Day 2, Fri 4 Dec: top 40 build for 8 h on the train Helsinki → Rovaniemi, pitch that evening at Kaamos Lodge
  to the challenge companies and investors. Everyone else: optional sauna tour, afterparty at Antler.
- Day 3, Sat 5 Dec: Lapland with partners and investors; all-day photo challenge.
- Day 4, Sun 6 Dec: back to Helsinki Central 17:39.
- Top 40 get a hotel night in Helsinki (Omena, Lönnrotinkatu 13), train both ways, two nights with meals.

## Day 1 schedule (EET)

| Time | What |
|---|---|
| 07:30 | Doors, check-in |
| 08:30 | Ground Hack starts (The Stage) |
| 09:00 | Challenge reveal, sponsor briefs |
| 09:30 | Dev starts |
| 10:30 | CREEM workshop |
| 11:00–13:00 | Lunch, Food & Co (A Bloc, Otaniementie 12, 2nd floor) |
| 11:00–16:00 | Cold Plunge comp & Sauna (Startup Sauna, 3rd floor) |
| 11:30 | Keenable workshop |
| 13:00 | AWS workshop (Design Factory main stage) |
| 14:00 | Boat (YC F26) workshop |
| 15:00 | Verda workshop |
| 16:30–17:30 | Dinner |
| **18:00** | **Submission deadline** |
| **18:15** | Round 1 pitches in the judging rooms, 6 rooms × 8 teams (moved from 19:30 on 2026-12-02; the rules text now says 18:15 too) |
| 20:00 | 12 finalists pitch on stage |
| 21:00 | Top 40 announced |
| 22:00 | Coach to the hotel (top 40); night at Omena Hotel, Lönnrotinkatu 13 |

Day 2: 07:30 breakfast at Bär bar (Fredrikinkatu 30); **08:20 train leaves Helsinki Central**.

## Main track: Keenable × CREEM (only this decides the top 40)

Open idea; every team must build with **both** CREEM and Keenable.
The page says: all projects must be built during the hackathon; qualification for the top 40 is strictly the main track.
CREEM's three example ideas are on the page (VERIFIED 2026-12-03, "just inspiration, not what we expect to see built"):

1. **Pricing Lab.** The agent takes a product idea or a URL and uses Keenable Search to find the closest competitors.
   Keenable SELECT turns their pricing pages into one sourced table, and Time Machine shows how those prices changed over time.
   It picks a pricing model, creates every tier in a CREEM sandbox with no keys or dashboard, and runs test checkouts to prove
   each one works. Result: a store priced from real data that you can actually pay in.
2. **"Add payments to my repo" agent.** Point it at a GitHub repo; it uses Keenable to read the docs for CREEM and the project's
   framework, spins up its own CREEM sandbox, writes the checkout and webhook integration, and fires test webhooks until
   everything passes. It hands back a pull request with a working paid flow. Developers pay per integration through CREEM,
   so the agent sells the exact thing it builds.
3. **An agent that sells to agents.** A paid endpoint other AI agents call for something they cannot easily get alone
   (enriched company data, verified facts, fresh prices), powered by Keenable. Calling agents pay per request with CREEM
   credits, so the only customers are machines. A hard engineering problem around metering, credits and reliability;
   the page calls it "probably the most forward looking idea of the three".

Keenable's own ideas are still not on the Resources tab (the page says "three ideas from CREEM's side"). Four combined ideas are on the
Keenable × CREEM deck linked there; see "Keenable × CREEM deck" below.

**Scoring, 100 points, 20 each:** technical execution · CREEM + Keenable integration (both central) ·
business logic (would someone pay, pricing sane) · creativity · demo (does it run).
Sales and traction score nothing at the Ground Hack.

**Submission:** 2-minute demo video on YouTube (mandatory), short description, public GitHub repo.
Repo must have no commits before the event. Credit open-source libs, APIs and models.
**Round 1 (18:15):** 6 judging rooms of 8 teams, 3 minutes per team: pitch and demo 1:30 (live or from your recording), Q&A 1:30.
Top 2 of each room go to the final. **Final (20:00):** 12 finalists on stage, 2:30 each "not a second more"; announced one by one, plug
in your computer when called. **21:00:** top 40 announced. The jury assesses the live presentation, not the video.

## Side challenges (do not count toward the top 40)

**Challenge 1, Boat: "Anti-SaaS, build something absurdly technical".** Judged only on technical novelty.
Boat must be the compute (one VM pushed hard, or hundreds forked), not just the demo host. Every
"faster/smaller/more" claim needs a baseline and a rerunnable script. Judging: technical depth 50%,
explanation + live demonstration 50%. Kirill (CTO, boat) judges every entry on Thursday before the 18:15 first-round pitches; the winner is announced on stage.
Boat VMs: full Ubuntu, up to 16 vCPU / 32 GB / 251 GB, no GPU, fork + snapshots, public IPv6,
CLI/REST/Python/TS SDKs. Contact Kirill for plans and credits (see Credits for the redeem code flow). Prizes: $10K / $5K / $2.5K credits + 1 yr plan + item.
Their ideas: sync for agent swarms, VM-per-actor simulation, stack-free inference/db/server beating
the standard tool (llama.cpp on CPU named as a fair target).

**Challenge 2, Verda: "build on the full-stack AI cloud"** (brief now on the page, VERIFIED 2026-12-03). Bounty during the Ground Hack
only, open to every challenge and track. Prizes: 1st €10,000, 2nd €5,000, 3rd €2,500 in cloud credits (the prize table says a €10,000
pool shared by the top 3; the brief text gives 10,000/5,000/2,500). Requirements: at least one Verda service runs the solution,
not a side feature; document the process (first idea → prototype, why each Verda product); post a summary link in the Discord channel;
built during Arctic Express. Ideas: Inference API (open-weight frontier models), GPU instances / Instant clusters (train or fine-tune),
CPU instances (agentic app calling model APIs), Serverless containers (host a model, show it under load).
Free compute: code ARCTIC-EXPRESS-2026 for €500 in the Verda console. Docs: https://docs.verda.com/.

Tick the challenges you're going for when submitting. Challenge judging runs during Round 1: each challenge sponsor gets a room, you
queue in front of it and have 3 minutes to explain how you pushed the sponsor's tech. Challenges are independent of the main track
(you can win one without being a finalist).

## Overall prizes

1st $2,000 · 2nd $1,500 · 3rd $1,000, all Anthropic API credits. Main winner picked by the main sponsor.

## Credits and setup (updated 2026-12-03; Resources tab "API Keys & Credits")

- **CREEM:** $10,000 in fee-free payment volume, team code **ARCTICEXPRESS26**, redeem at creem.io/arctic-express-26 (Settings → Billing → Promo code).
  Live payments turn on once the code is redeemed; before verification a team can accept up to $2,000 total live payments; verification is needed for payouts.
- **Keenable:** **$300** in credits per builder (= 75,000 searches or fetches), code **ARCTIC27**, sign up at app.keenable.ai → Billing → Promo code → Redeem.
  No card; valid until 6 Dec 23:59 Helsinki. Code page: https://artifacts.keenable.ai/arctic/. The deck says the winning team gets $10,000 in Keenable credits.
- **Verda:** €500 compute, code ARCTIC-EXPRESS-2026 (console).
- **boat:** claim a code on the Resources/Hackiterate page, then boat.dev → Dashboard → Billing → "Redeem code" with the ARCTIC- code and
  complete checkout for the first month of the $100 plan free. Cancel at the end of the hackathon to avoid being charged.
- Anthropic: **$100** (raised from $50 on 2026-12-02) Claude API credits per participant, active 3 Dec 08:00 – 6 Dec 23:59 Helsinki time,
  claimed through a form linked in the Resources tab (sign into the Console account first).
- Lovable: redeem a code from the Hackiterate page, then follow community-hackathon-playbook.lovable.app/participant-resources#credits.
- Framer: Pro free for a year ($360 value), pre-seed/seed, new Framer users only, sign up at framer.com/startups with partner "NS27".
- AWS workshop prereqs: install Kiro CLI and Kiro Crew, sign in with `kiro-cli` (commands in Resources tab).

## Partners (page's own one-liners, paraphrased)

| Partner | Role here | What it is |
|---|---|---|
| CREEM | Main track (required) | Payments, tax, compliance for SaaS/AI startups |
| Keenable | Main track (required) | Web search infra for AI agents; claims #1 on Artificial Analysis |
| Boat | Challenge 1 | Persistent EU cloud VMs for agents, YC-backed (YC F26) |
| Verda | Challenge 2 | European GPU cloud, clusters, serverless inference |
| AWS | Tool partner, workshop | Bedrock, Kiro |
| Anthropic | Overall prizes, credits | Claude |
| Lovable | Credits | Prompt-to-app builder |
| Framer | Credits | No-code site builder |
| Project A | Investor | Berlin early-stage VC |
| Transition VC | Investor | European climate/energy-transition VC |
| Startup Foundation, Explore The North | Logos only | No description on the page |

## Judges: who they are (VERIFIED in logged-in LinkedIn, Chrome, 2026-12-02; new names from the Judges tab 2026-12-03 below the table)

The event page links only Natalie Chan's LinkedIn; the others were matched by name + sponsor in LinkedIn people search.

| Judge | Side | Role (LinkedIn) | Judges | What they want (summary of judges/<name>.md; mostly inferred) |
|---|---|---|---|---|
| Vyacheslav Koliyanov | CREEM | CTO @ Creem, ex-fintech head of eng, Tallinn | Main track | Payments correctness: verified, idempotent webhooks, no double charge, clean test/live split, event-driven. Hand-wavy payments hurt |
| Samuel Pitko | CREEM | Senior Product Engineer @ Creem, Tallinn | Main track | Live demo early, real CREEM code path (checkout → webhook → unlock), finished-feeling checkout UX, honest about stubs. Keenable + CREEM in one loop |
| Martins Jurkans | CREEM | Technical Operations @ Creem, Tallinn | Main track | Beyond a checkout button (subscriptions, usage/credits, license keys); one-line value prop + a price; clear copy; something that would really run for a merchant |
| Kirill Makarov | Boat | Co-founder @ Boat (YC F26), Paris | Boat challenge; main-track rooms likely | Boat as the engine (fork/snapshot, many VMs), baseline + rerunnable bench, honest limits, odd technical ideas |
| Klaus Julin | Verda | Staff SWE @ Verda, Introist CTO, Helsinki | Verda challenge | Real agent architecture, not a wrapper; agents that do the work ("remove the agent: does the process still run?"); sandboxing/security; GPU only where needed |
| Alexander Fedchin | Verda | Software Engineer @ Verda, Helsinki | Verda challenge | Polished working UI, clean integration (thin evidence) |
| Natalie Chan | Project A | Technical Investment Analyst @ Project A, "13x hackathon winner", London ([in/nataliefwc](https://linkedin.com/in/nataliefwc)) | Rooms + top 40 | Reliability over flashy demo, more than a wrapper, who pays; visible progress through the day; physical-world/frontier angle a plus |
| Miha Pavlovič | Project A | Senior Associate, DeepTech & DefenceTech, Munich | Rooms + top 40 | Market size, who pays, why now, defensibility; resilience/sovereignty framing |
| Inès(-Rose) Masson | Transition | Early-stage VC @ Transition Ventures, London | Rooms + top 40 | Team quality first; real industry outcome; physical-world/climate AI; can follow infra pitches |
| Louis Rosenthal | Iterate | Founder Louro Events (event production), Paris | Organiser side | Clear, confident, on-time pitch; demo that works on stage |
| George Trushevskij | ? | Founder TRU Synth (persistent AI agents), SF | Builder judge | Persistent agents doing real business work end to end; clear architecture and honest limits; vivid demo |

**Added to the Judges & Mentors tab by 2026-12-03 (not yet researched, no LinkedIn match done):** Noel Matero ("Working on LLM Inference at Verda"),
Elias Simojoki ("Working on LLM Inference at Verda"), David Pacák ("backing cool ppl @ transition ventures"), Dominik Diak
("talent & investing @ [tbd]", listed twice), Otto Bäckman ("CEO Office - Founder's Associate", company not stated), Svitlana Chaplinska (no bio, no company).
The tab shows no side labels; Verda and Transition are inferred from the bios. Natalie Chan's bio now reads "Analyst @ Project A, backing early-stage deeptech founders".

Keenable has no judge labelled on the list. George Trushevskiy (the Judges tab spells it Trushevskij) presents the Keenable × CREEM deck as "Founding GTM, Keenable" (VERIFIED 2026-12-03); he was also Keenable's sponsor judge at Agentware (Nov 2026; see past-winners.md). That he judges here is still ASSERTED.

**Natalie Chan, the one with the clearest taste on record (her own posts):** 13 hackathon wins; builds
hardware/CAD tools (Bevell: photo to DXF/SVG; CADabra, 2nd of 47 at a Unicorn Mafia hack). Her post
"what 13 wins taught me" says flashy demos are not a business, judges are "window shoppers", and the
hard part is making it reliable, not the 6-hour demo; "Stop building. Start selling." At Project A she
wants data centres, robots, biotech/techbio, software meeting the physical world. Gives a "How to win a
hackathon" workshop. Expect her to probe: real users, does it work every time, is it more than a wrapper.

## Main track: what to prioritise (synthesis of rubric + judges above)

Rubric is flat (5 × 20), so the order below comes from what the main-track judges stress. Four of them
weigh the same thing from different angles: a real, working loop, not slides. Keenable has no judge, so
its 20% integration share is scored by people who know CREEM best.

1. **A demo that runs end to end, live, every time.** Covers "demo" and "technical execution" (40 pts) and is
   the first thing Natalie, Samuel, Louis and Klaus look for. Freeze scope early; rehearse the 1:30 path.
2. **Real CREEM, done correctly.** Test-mode checkout → signed webhook → state change (access/credits) on screen;
   idempotent handler. Go past a button: subscriptions, usage/credit billing or license keys (Vyacheslav, Samuel, Martins).
3. **Keenable inside the core loop, not bolted on.** Search drives what gets sold or charged (e.g. agent searches,
   then bills per result). Both must be central for the integration 20.
4. **Business logic in one line.** Who pays, a concrete price, why now (Martins, Miha, Natalie, Inès).
   Traction scores nothing; don't spend time on it.
5. **Honesty about limits.** Say what is stubbed; no invented numbers (Samuel, Kirill, George, Natalie).
6. **Creativity last.** It is 20 pts but no main-track judge leads with it; an agent that does real work
   (Klaus, George) is the novelty that also scores elsewhere.

Open: which judges sit in our round-1 room is unknown; the idea itself is Q-001.

## Other tabs (Chrome, 2026-12-02; Buzz, Pictures, Projects re-read 2026-12-03)

- **Teams:** 45 teams registered, ours is **First Light** (3 members; join code is on the Teams tab, not copied here).
  Others include SPAM², Pride of the UK v3, Snowpiercer, We Have Mythos Access, Santa Claude, The London Mafia,
  Spanish Mafia, Berkeley Baris Boys, Cold Start, Proof by Demo, Polar Knights, Git Happens… (several UK/Spain/Italy groups).
- **Buzz (2026-12-03):** ~85.4k impressions, 1.2k views, 1.4k reactions, 6 posts (was ~26.6k on 12-02). Top: Yoan Di Cosmo "first hackathon on a train" 893 reactions, Henri Bonamy 429, Alex Choi tweet 1.2k views; NS27 posts "1,500+ applicants", "ONE OF 200!".
- **Pictures:** "No pictures yet" (2026-12-03). **Projects:** "Projects open after the event; submissions become public once the hackathon ends."

## Discord (read in Chrome, 2026-12-02)

The invite (discord.com/invite/t96yNjetu, from Louis of Iterate) leads to Iterate's shared server, with one category per
hackathon. The "🇫🇮 Arctic Express Hackathon" category has only #📣announcements, and it is still empty.
#rules is locked for us. Expect the event channels to open at check-in.

## Re-check 2026-12-02 evening

Tracks unchanged: main track CREEM × Keenable, Boat, Verda. Keenable ideas still "Coming soon".
Changed: Anthropic credits $50 → $100; first-round pitches 19:30 → 18:15 in the schedule (rules section still says 19:30).

## Keenable × CREEM deck (VERIFIED 2026-12-03, https://keenable-arctic-deck.trusynth.workers.dev/full, linked from the Resources tab)

Presented by George Trushevskiy, Founding GTM, Keenable ("title partner"). Contains the Keenable ideas the Resources tab still lacks.

**Joint challenge line:** "Build an agent people would pay for. Live web data from Keenable. Billing through Creem."
**Combined ideas (Keenable finds it, Creem sells it):**
1. Research on a meter: Keenable searches and reads the web; Creem credits charge per report.
2. A watcher people subscribe to: Keenable Monitors catch new deals, jobs or news; a Creem subscription bills monthly.
3. Tables for sale: Keenable SELECT turns pages into a sourced table; sell each one on your storefront.
4. Two MCPs, one agent: it finds what people are looking for, then opens a product for it.
**Worked run (one laptop, 3 Dec):** task "Research the Lapland northern lights this weekend. Sell the brief for $9." → `search_web_pages` →
`fetch_page_content` → `POST test-api.creem.io/v1/sandboxes` → `POST /v1/products` ($9 one-time, test mode) → `POST /v1/checkouts`.

**CREEM slides:** "We take care of the money side" (global tax, invoices, refunds, chargebacks, fraud, compliance). An agent can open a
store with `curl -X POST https://test-api.creem.io/v1/sandboxes`: no signup, no API key, claim later at creem.io/claim. Toolbox: MCP
(Claude, Cursor, ChatGPT run your store), CLI, subscriptions (seats, trials, upgrades), credits (sell usage, top up, spend), license keys,
revenue splits, affiliates, storefronts (a shop page, no website needed). New: creem.io/marketplace (agent searches APIs/data/SDKs/credits,
human taps pay with a normal Creem checkout, agent gets the key/file/credits).
**"What earns extra points" (CREEM slide, not in the rubric on the Judging section):** a creative setup (agent opens the store, a split pays
the whole team, a storefront instead of a website) and features used in a fun way (credits as game coins, license keys as tickets, affiliates who sell for you).

**Keenable slides:** two tools, `search_web_pages` (ranked pages with citeable excerpts) and `fetch_page_content` (clean markdown; add a prompt to get
only the part you need). Monitors: `keenable monitors create "<topic>" --every 1d` returns only new pages. Setup: `brew install keenableai/tap/keenable-cli`,
`keenable login`, `keenable configure-mcp --all`; try `keenable search "aurora forecast"` with no account. MCP server `api.keenable.ai/mcp`; Codex/Cursor
should turn off their own web search (docs.keenable.ai/default-web-tool). After the credits: $4 per 1,000 requests ($1 per 1,000 on dedicated capacity, 100+ RPS);
every organisation gets 100,000 free requests a month; each search and each fetch is one request. Questions: george@keenable.ai.

## Re-check 2026-12-03 (headless Chrome, ~10:50 EET, after the 09:00 reveal)

Read: HOME, RESOURCES (full text from the page's server payload), JUDGES & MENTORS, BUZZ, PICTURES, PROJECTS, plus the linked Keenable code page,
Keenable × CREEM deck and CREEM team-pass page. **Not readable:** TEAMS and JUDGING SCHEDULE. Clicking them headless and logged-out left the
HOME view showing; whether they need a login is unconfirmed. The 2026-12-02 team list (45 teams, ours First Light) is therefore unchanged and unverified today.

Changed versus the 2026-12-02 notes:
- **Challenge revealed:** open main track, one requirement: build with both CREEM and Keenable. Top 40 qualification is strictly the main track. Built during the hackathon.
- **CREEM's three ideas** are now quoted in full above (the "add payments to my repo" agent has its full description). **Keenable's ideas are not on the Resources tab**; the page only has CREEM's. Keenable's four combined ideas are in the deck section.
- **Round 1:** 6 rooms of 8 teams (was ~7 × 8); **12 finalists** (was 14); final pitch **2:30** (was 3 min + 1 min Q&A); the rules text now says 18:15 (was 19:30). Challenge judging is in sponsor rooms during Round 1, 3 minutes each.
- **Schedule additions:** 11:00–16:00 Cold Plunge comp & Sauna; 22:00 coach to the hotel; Local Tour times and photo challenge detail; flights after 20:00 on Day 4 recommended; Day 2 and 3 full schedule goes to the top 40 only.
- **Credits:** CREEM $10,000 fee-free (ARCTICEXPRESS26, $2,000 live cap before verification); Keenable $300 per builder (ARCTIC27, no card, until 6 Dec 23:59); Verda €500 (ARCTIC-EXPRESS-2026); boat ARCTIC- code, first month of the $100 plan free (cancel later); Lovable and Framer details; Anthropic $100 unchanged.
- **Verda challenge** brief is now on the page: requirements, ideas, 10,000/5,000/2,500 EUR split (previously "no further rules").
- **Boat challenge:** same text; added that Kirill judges before 18:15 and the winner is announced on stage (previously "before 19:30").
- **Judges tab:** six names added: Noel Matero, Elias Simojoki, David Pacák, Dominik Diak, Otto Bäckman, Svitlana Chaplinska. The eleven earlier judges are all still listed.
- **Buzz:** ~85.4k impressions (was ~26.6k). **Projects:** open only after the event. **Pictures:** none yet.
- **Discord:** a second link, https://discord.gg/yFFDfuJAf, is the Resources tab's event link; wifi is "aalto open".
- Resources tab also links the opening slides: https://docs.google.com/presentation/d/1yihQDtQ68ZRyUosx16ozzjC2b0H7mdULy4pLQDVFKj8/edit
- Unchanged: scoring (5 × 20), submission (2-minute YouTube video, short description, public repo, no prior commits), overall prizes ($2,000/$1,500/$1,000 Anthropic credits), partner one-liners, Day 2 train 08:20, Day 4 arrival 17:39.
