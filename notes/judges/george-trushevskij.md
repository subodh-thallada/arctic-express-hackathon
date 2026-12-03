# George Trushevskij (judge, Arctic Express Hackathon)

Owner topic: judge George Trushevskij. Researched 2026-12-02 with web search/fetch only.

## Identity: NOT DISAMBIGUATED
- The event page gives only the name. VERIFIED: notes/HACKATHON.md.
- Searches for "George Trushevskij", Cyrillic "Георгий Трушевский", and other spellings
  (Trushevsky, Trushevskiy, Trushevskii) found no page tying anyone to the hackathon, its sponsors
  (CREEM, Keenable, Boat, Verda, AWS, Anthropic, Lovable, Framer, Project A, Transition VC, Startup Foundation,
  Explore The North), Iterate, Aaltoes or NS27.
- One candidate: **Georgy Trushevskiy**, LinkedIn https://www.linkedin.com/in/georgy-trushevskiy/.
  A search snippet shows: Founder at TRU Synth, ESCP Business School, San Francisco Bay Area, posts about
  "autonomous business operations". ASSERTED: snippet only, the page was not loaded, and the spelling differs (Georgy/-iy vs George/-ij).
  A search for "TRU Synth" found nothing.
  Nothing links him to this event, so he is a lead and not a confirmed match.

## Not found
- Role, career, website/X/GitHub, talks, investments, judging history: nothing attributable.

## How to settle
- Ask the organisers on the event Discord, or read his badge or intro at the event. Then open the LinkedIn profile above
  and check whether it is him.

## How to pitch to him (generic; no evidence on his taste)
- Use the main-track rubric in notes/HACKATHON.md. Without evidence on him, do not tailor the pitch to a guess.
- If he is the TRU Synth founder, his posts are about autonomous business operations: an agent that runs a
  business loop end to end with real payments (CREEM) and research (Keenable) would fit. ASSERTED.
- Show it working live; mention the "autonomous" part only where the system actually runs without a human step.

## Update from LinkedIn in Chrome (2026-12-02, VERIFIED)

See the judges table in ../HACKATHON.md; it supersedes the "unidentified" findings above.

## Round 2: hackathon history and taste

Searched 2026-12-02 (WebSearch/WebFetch only). The aitinkerers.org pages returned 403 on fetch, so everything below comes from search snippets and is ASSERTED with source URLs:

- AI Tinkerers NYC hackathon (https://nyc.aitinkerers.org/hackathons/h_pqJyTJw5EOI/teams/ht_lK21BWPpvbc): he was team lead of team "George" and submitted an entry. The snippet gives no placement and no project description. His self-description there: founder of TRU SYNTH, building SynthOS, "a voice-controlled platform for running business workflows with natural language". He previously grew TRU Productions to a sale. He is a solo developer using Claude Code and is building SaaS spend-management/procurement automation (spend.trusynth.com).
- Another AI Tinkerers NYC team listing (team "SynthOS") describes him as ex-Google and an ESCP grad building SynthOS with Rust, TypeScript and "ontology-backed AI agent infrastructure".
- He appears as an accepted member of "Royal Challengers" (an AI interfaces hackathon, NYC; https://nyc.aitinkerers.org/hackathons/h_A9yKNMv3YnA/teams per search) and of "Claworporate": four AI agents debating biology, psychology, economics and physics over XMTP/Convos/OpenClaw.
- NOT FOUND: no wins, no GitHub, no posts under "Trushevskij".

Taste (inferred, weak): he is a serial hackathon participant on the AI Tinkerers circuit. He builds voice/natural-language control of business workflows and multi-agent setups with structured (ontology) backing. Expect him to value agents that do real business work end to end, and practical automation over novelty. That inference rests on what he builds, not on anything he has said as a judge.

## Round 3: full LinkedIn profile (read in Chrome, 2026-12-02, VERIFIED)

LinkedIn: linkedin.com/in/georgy-trushevskiy (spelled Georgy Trushevskiy). Mutual connections include Arturs and Gleb (NS27 organisers), so he is likely in the NS27 circle.
- Founder & AI engineer, TRU Synth (Feb 2024–, San Francisco): persistent AI workers ('Synths') with memory, tools, own email/phone/website, plus a native Swift macOS workspace. Focus: durable state, permissions, recovery, observability, cost controls. trusynth.com, github.com/gtrush03.
- Before: Google Trust & Safety via Cognizant (Lisbon), ran a Paris creative/marketing studio (20+ clients, team of 6), market-entry consulting, founded a hydroponics brand at 17 in Prague, actor in Miracle Workers S2, clothing brand at 14.
- About: says his project docs state architecture, dependencies and limitations clearly.
- **Taste:** agent infrastructure builder with a marketing/storytelling past. Likely rewards persistent, reliable agents that do real work, with clear architecture and honest limits, and a strong pitch.

## Round 4: recent writing (2026-12-02)

- trusynth.com: VERIFIED (https://trusynth.com). TRU's SynthOS is a native macOS app for Apple silicon. Each asset gets a "Synth" with its own AI computer: email, website, memory, phone and voice. Agents use a browser, a terminal, scheduled loops and connected apps, and their output goes to a vault of plain files.
  - Values: ownership ("Every update and every action lands in the Synth's own record"), approval gates on risky actions, paying model makers directly "with no markup", and memory that compounds.
- github.com/gtrush03: VERIFIED (https://github.com/gtrush03). He has 211 repos. Pinned, mostly NYC hackathon builds:
  - genie: a JellyJelly feed routed to autonomous Claude Code agents that deploy products
  - ghost: a Monad trading agent
  - greenroom: three agents in an encrypted group chat
  - HACKERA: World Cup scouting multi-agent, claims 81% accuracy
  - oracle-society and oracle-world-explorer: agents in Gaussian-splat 3D worlds with gesture control
- Taste read: a serial hackathon builder who likes autonomous multi-agent systems with a vivid demo, 3D/visual flair, and agents that hold real identities and tools.

## Round 4: GitHub repos read 2026-12-03 (github.com/gtrush03, public API)

- **keenable-takehome** (Oct 2026), VERIFIED from its README: "Search, with a clock", his take-home for **Keenable's Founding GTM role**. He ran Keenable's live API against seven rival search APIs.
  - Where he says Keenable wins: the `query_time` fence (point-in-time search). Results that gave the outcome away: 1 of 70 with the fence vs 10–37 of about 70 for rivals; useful pre-event results per top 10: 0.4 (no fence) → 4.3 (`query_time`). His lead use case: fintech backtests without lookahead.
  - Where he says Keenable loses: questions about now, 23 of 39 vs Exa 39 of 39.
  - He found a product bug (a 2022 page served 2024 text under the fence) and labels every number MEASURED, MODEL or CITED.
- **keenable-pilot-desk** (Sep 2026), VERIFIED: runs a prospect's queries through Keenable's Search API and returns a pilot verdict (latency, expected source in top 3, freshness, point-in-time runs).
- **synth-order-desk** (Sep 2026 hackathon), VERIFIED: ask → check → explicit approval → act → remember; a proof index with receipts for every sponsor tool.
- Whether he now works for Keenable is not established (ASSERTED at most). He is the judge who knows Keenable best.
- Taste (inference from these repos): measured evidence over claims, honest statement of limits, explicit approval before actions, each sponsor tool given a concrete job with a receipt. Point-in-time search is what he thinks makes Keenable special.
- Consequence for us: ideas that depend on very fresh results lean on Keenable's weak side; ideas that use `query_time` / Time Machine lean on its strong side.
