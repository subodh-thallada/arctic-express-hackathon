# Anthropic (Claude API, credits)

Owner topic: Anthropic as credits and overall-prize sponsor at Arctic Express. Researched 2026-12-02, web search only.

## Offered here (VERIFIED, notes/HACKATHON.md, from iterate.inc page)
- $50 Claude API credits per participant, active 3 Dec 08:00 to 6 Dec 23:59 Helsinki time, claimed via the form in the
  Resources tab; sign into the Console account first.
- Overall prizes in Anthropic API credits: $2,000 / $1,500 / $1,000. Winner picked by the main sponsor, not Anthropic.

## Fastest path in a 9-hour build
1. Tonight: create/sign into a Console account at https://console.anthropic.com, make an API key, put it in `.env` (never commit).
2. Claim credits Thursday after 08:00; they will not show before then.
3. SDK: `pip install anthropic` or `npm i @anthropic-ai/sdk`; Messages API with tool use covers agent ideas. Claude Code
   for building. (ASSERTED: standard SDK usage; check model ids in the docs, do not hard-code from memory.)

## Gotchas
- Credits start 08:00 Thursday; test with a personal key before then or wait (VERIFIED window, notes/HACKATHON.md).
- New accounts have low rate-limit tiers; a demo with many parallel calls may hit 429s. Add retry/backoff (ASSERTED).
- $50 per person goes fast with large models and long contexts; pool keys per team and cache prompts (ASSERTED).

## Docs
- https://docs.anthropic.com (API, tool use, prompt caching) · https://console.anthropic.com (ASSERTED URLs, not fetched)

## People likely present
- Unknown. No source names an Anthropic person at this event, and none of the 11 judges is tied to Anthropic by any source found.
- Anthropic is active in the region: "Build with Claude Helsinki" lab, 28 May 2026 (VERIFIED,
  https://anthropic.swoogo.com/build-with-claude-helsinki-2026/register); Claude Founder House Stockholm
  (VERIFIED, https://www.anthropic.com/events/claude-founder-house-stockholm); a "Claude Community Helsinki" meetup series
  (ASSERTED, LinkedIn snippet https://fi.linkedin.com/in/lvguowei); a Helsinki talk at Maria 01 on 17 Nov 2026 (ASSERTED, search summary).

## What they have rewarded
- Anthropic-run hackathons publish winners, e.g. "Built with Opus 4.7" Claude Code hackathon
  (https://claude.com/resources/articles/meet-the-winners-of-built-with-opus-4-7-claude-code-hackathon). Not read in detail; criteria ASSERTED unknown.
