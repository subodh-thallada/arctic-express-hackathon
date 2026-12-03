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

Source: https://iterate.inc/arctic-express-hackathon (HOME, JUDGES & MENTORS, RESOURCES tabs),
read in Chrome on 2026-12-02. Everything below is VERIFIED from that page unless marked.
Organised by NS27 x Iterate x Aaltoes. Discord: https://discord.com/invite/t96yNjetu

## Our goal: top 40 (team First Light)

40 seats ≈ 10–13 teams of ~50, about the top 20%. Path: top 2 of our ~8-team room at 19:30 → one of 14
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
| 11:00–13:00 | Lunch, Food & Co (A Bloc, Otaniementie 12) |
| 11:30 | Keenable workshop |
| 13:00 | AWS workshop (Design Factory main stage) |
| 14:00 | Boat (YC F26) workshop |
| 15:00 | Verda workshop |
| 16:30–17:30 | Dinner |
| **18:00** | **Submission deadline** |
| **18:15** | Round 1 pitches, ~7 rooms × 8 teams (schedule moved from 19:30 on 2026-12-02; rules text still says 19:30) |
| 20:00 | 14 finalists on stage |
| 21:00 | Top 40 announced |

Day 2: 07:30 breakfast at Bär bar (Fredrikinkatu 30); **08:20 train leaves Helsinki Central**.

## Main track: Keenable × CREEM (only this decides the top 40)

Open idea; every team must build with **both** CREEM and Keenable.
CREEM's example ideas (inspiration only): Pricing Lab (Keenable Search + SELECT + Time Machine
to price from competitor data, tiers created in a CREEM sandbox); an "add payments to my repo" agent
that opens a PR with working checkout and webhooks; an agent that sells to agents, paid per request
in CREEM credits. Keenable's ideas: "coming soon" on the page.

**Scoring, 100 points, 20 each:** technical execution · CREEM + Keenable integration (both central) ·
business logic (would someone pay, pricing sane) · creativity · demo (does it run).
Sales and traction score nothing at the Ground Hack.

**Submission:** 2-minute demo video on YouTube (mandatory), short description, public GitHub repo.
Repo must have no commits before the event. Credit open-source libs, APIs and models.
**Round 1:** 1:30 pitch+demo, 1:30 Q&A; top 2 per room to the final. **Final:** 3 min + 1 min Q&A.

## Side challenges (do not count toward the top 40)

**Challenge 1, Boat: "Anti-SaaS, build something absurdly technical".** Judged only on technical novelty.
Boat must be the compute (one VM pushed hard, or hundreds forked), not just the demo host. Every
"faster/smaller/more" claim needs a baseline and a rerunnable script. Judging: technical depth 50%,
explanation + live demonstration 50%. Kirill (CTO, boat) judges every entry before 19:30.
Boat VMs: full Ubuntu, up to 16 vCPU / 32 GB / 251 GB, no GPU, fork + snapshots, public IPv6,
CLI/REST/Python/TS SDKs. Ask Kirill for credits. Prizes: $10K / $5K / $2.5K credits + 1 yr plan + item.
Their ideas: sync for agent swarms, VM-per-actor simulation, stack-free inference/db/server beating
the standard tool (llama.cpp on CPU named as a fair target).

**Challenge 2, Verda:** Ground Hack only; top 3 share €10,000. No further rules on the page yet.

Tick the challenges you're going for when submitting.

## Overall prizes

1st $2,000 · 2nd $1,500 · 3rd $1,000, all Anthropic API credits. Main winner picked by the main sponsor.

## Credits and setup to do before Thursday

- Anthropic: **$100** (raised from $50 on 2026-12-02) Claude API credits per participant, active 3 Dec 08:00 – 6 Dec 23:59 Helsinki time,
  claimed through a form linked in the Resources tab (sign into the Console account first).
- Lovable: credits via their hackathon playbook page (linked in Resources).
- Framer: Pro free for a year, new users, sign up at framer.com/startups with partner "NS27".
- AWS workshop prereqs: install Kiro CLI and Kiro Crew, sign in with `kiro-cli` (commands in Resources tab).
- Boat: credits from Kirill.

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

## Judges: who they are (VERIFIED in logged-in LinkedIn, Chrome, 2026-12-02)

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

Keenable has no judge labelled on the list, but George Trushevskiy was Keenable's sponsor judge at Agentware (Nov 2026; see past-winners.md). He is probably Keenable's judge here too. ASSERTED.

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

## Other tabs (Chrome, 2026-12-02)

- **Teams:** 45 teams registered, ours is **First Light** (3 members; join code is on the Teams tab, not copied here).
  Others include SPAM², Pride of the UK v3, Snowpiercer, We Have Mythos Access, Santa Claude, The London Mafia,
  Spanish Mafia, Berkeley Baris Boys, Cold Start, Proof by Demo, Polar Knights, Git Happens… (several UK/Spain/Italy groups).
- **Buzz:** ~26.6k impressions; NS27 LinkedIn post "1,500+ applicants"; Henri Bonamy (Iterate) post, 429 reactions.
- **Pictures / Projects:** empty until the event.

## Discord (read in Chrome, 2026-12-02)

The invite (discord.com/invite/t96yNjetu, from Louis of Iterate) leads to Iterate's shared server, with one category per
hackathon. The "🇫🇮 Arctic Express Hackathon" category has only #📣announcements, and it is still empty.
#rules is locked for us. Expect the event channels to open at check-in.

## Re-check 2026-12-02 evening

Tracks unchanged: main track CREEM × Keenable, Boat, Verda. Keenable ideas still "Coming soon".
Changed: Anthropic credits $50 → $100; first-round pitches 19:30 → 18:15 in the schedule (rules section still says 19:30).
