# Past winners at Iterate hackathons

Owner topic: who won earlier Iterate-run hackathons and what judges rewarded.
Researched 2026-12-02 with WebSearch/WebFetch only.

## Found
- Mistral Worldwide Hackathon (28 Feb-1 Mar 2026, 7 cities, Iterate-run). Prizes: global winner
  gets $10k, $15k credits and a Mistral hiring opportunity. Each city has 1st-3rd places. Special awards
  cover Best Vibe Usage, Best Use of ElevenLabs, Best Video Game, Best Use of Agent Skills, "Next Unicorns"
  (pitch to VCs) and Best Architectural Modification (hiring opportunity) (VERIFIED,
  https://worldwide-hackathon.mistral.ai). The site names no winners and no criteria.
- SF edition, 3rd of ~70 teams, 36 hours: Canard Security (UC Santa Cruz), a vishing simulation
  platform. An LLM agent places live, adaptive calls posing as an exec or IT staff, using ElevenLabs
  TTS and Twilio, with scenarios the company can configure (VERIFIED,
  https://news.ucsc.edu/2026/03/ucsc-trio-takes-third-at-2026-mistral-ai-hackathon-with-cybersecurity-platform/).
- huggingface.co/iteratehack lists project Spaces such as Unitree G1 terrain training, a LiveKit agent
  backend and a Qwen3 adapter evaluator. No winners are marked (VERIFIED, https://huggingface.co/iteratehack).

## Not found
- No 1st/2nd place or global winner for any Iterate event; no published judging rubric. Luma pages
  and the Voice AI Paris page list prizes only ("surprise prizes").

## Patterns (thin evidence, ASSERTED)
- The one placing we know of was a working, live demo with a real-world buyer (security teams), built on
  sponsor tooling (ElevenLabs). The special awards reward sponsor-tool use and model modification,
  and hiring prizes signal that technical depth counts.
- One data point is not a pattern. Treat this as a hypothesis only.

## What would settle it
- Ask Iterate staff at the event, or find winner posts on Iterate's Instagram (@iterate_hack) or LinkedIn.

## CREEM and Keenable as hackathon sponsors (searched 2026-12-02)

**No past winners found for either.** A CREEM or Keenable sponsored hackathon with published winners has not turned up.

- CREEM: no sponsored track, "Best use of CREEM" prize or winner found on Devpost, Luma or creem.io/blog. Ask at the 10:30 workshop.
- Keenable: it sponsors with API credits and judges, not with its own tracks (search snippets, ASSERTED unless marked):
  - **Agentware** (27–30 Nov 2026, https://www.agentwarehack.com): Keenable is a prize sponsor. Every builder gets $200 in credits, and the Research & Study and Browser Agent winners get $1,000 more. Judge J-30 is **"George Trushevskiy, Keenable · Sponsor judge"**. Winners are due 11 Dec 2026. VERIFIED (page read by a fetch agent, 2026-12-02).
  - Also named as a sponsor (credits or silver) at Cutie Hack 2026, the DNAForge × MTC Berkeley AI×Biology hack and the HackPack course hack. A Keenable GTM person judges the Agent Attribution Hackathon (11–13 Dec). ASSERTED.
  - Closest project to ours: "usefulness-search" (https://github.com/Ayobamiu/usefulness-search), from an innovation-intelligence hackathon in Berkeley, Oct 2026. It is a usefulness score and pricing layer on top of Keenable search, with simulated prices. No prize is recorded. VERIFIED (HN Showcase post).

What Keenable rewards there: research agents and browser agents, meaning agents that read the web and do the legwork.

## Closest analog winner: Intel Marketplace (Nevermined Autonomous Business Hackathon)

Source: https://www.linkedin.com/posts/peixi-xie_such-a-unique-experience-building-intel-marketplace-activity-7439319334717587457-dsTU (post read by a fetch agent on 2026-12-02; about 8 months old, no exact date or place given). VERIFIED as the post's own claims.
- Result: "overall 1st Place and Best Global Submission". Team: Peixi Xie, Dhrumil Deepak Shah, Kush Ise.
- Built: "an AI-powered intelligence marketplace that autonomously buys and sells real-time world intelligence". It sells geopolitical, market and cyber briefings, paid per request. It also finds other agents through a discovery API and buys from them. A live command-centre dashboard covers 20+ data categories.
- Stack: Strands Agent (Claude Sonnet), Apify, **Exa** for search, Nevermined x402 per-request payments settled on-chain, A2A. **It does not use Keenable or CREEM.**
- For us: this is the same shape as CREEM's third example idea (an agent that sells to agents, paid per request). Exa is the role Keenable fills here, and per-request credits are the role CREEM fills. It won with both sides of the market working live and a dense visual dashboard.
