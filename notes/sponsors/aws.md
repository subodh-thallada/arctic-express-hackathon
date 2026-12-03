# AWS (Bedrock, Kiro CLI, Kiro Crew)

Owner topic: AWS as a tool partner at Arctic Express. Event facts come from notes/HACKATHON.md.
Researched 2026-12-02 with web search only.

## Offered here
- Tool partner; AWS workshop 13:00 Day 1 at the Design Factory main stage (VERIFIED, notes/HACKATHON.md).
- Prereqs: install Kiro CLI and Kiro Crew, sign in with `kiro-cli` (VERIFIED, notes/HACKATHON.md).
- AWS credit amount for participants: not stated on the event page; unknown. Ask at the workshop.

## What Kiro CLI and Kiro Crew are
- **Kiro CLI**: AWS's terminal coding agent; built on the Amazon Q Developer CLI agent, adds social login,
  Haiku 4.5 and an "Auto" agent; install command on kiro.dev (ASSERTED, search summary of
  https://aws.amazon.com/jp/blogs/news/introducing-kiro-cli and https://kiro.dev/). Proprietary, metered by credits (ASSERTED, same).
- **Kiro Crew**: open-source workspace to run several Kiro coding agents across sessions, tools and tasks;
  runs on top of Kiro CLI, talking to it over the Agent Client Protocol (`kiro-cli acp`) (VERIFIED for ACP:
  https://kiro.dev/docs/crew/installation/; open-source/multi-agent framing ASSERTED from
  https://www.infoworld.com/article/4204961/ and https://aws.amazon.com/jp/blogs/news/introducing-kiro-crew/).
- Crew session harness can also be Claude Code, Codex, OpenCode, goose and others (preview) (ASSERTED,
  search summary of https://kiro.dev/docs/crew/features/).

## Fastest path in a 9-hour build
1. Before Thursday: install Kiro CLI, `kiro-cli` sign-in, then Crew (desktop app is simplest; it bundles kiro-cli
   and does device-code sign-in) (VERIFIED, https://kiro.dev/docs/crew/installation/).
2. Non-desktop: `kirocrew setup`, `kirocrew doctor`, `kirocrew gateway` (port 5476) (VERIFIED, same).
3. Use Kiro as a coding agent alongside Claude Code; use Bedrock only if the product needs AWS-hosted models.
   AWS is not scored in the main track (VERIFIED, scoring in notes/HACKATHON.md), so keep it optional.

## Gotchas (VERIFIED, https://kiro.dev/docs/crew/installation/)
- Python 3.12+ needed for Crew. Do NOT `pip install "kirocrew[...]"`: that name on PyPI is an unrelated package.
- ~610 MB embedding model downloads on first start; do it at home, not on venue Wi-Fi.
- Old kiro-cli lacks `acp`: setup stops with "Kiro CLI update needed"; run `kiro-cli update`.
- Bedrock: model access must be enabled per region/account before first call (ASSERTED, standard AWS behaviour, not checked here).

## Docs
- https://kiro.dev/ · https://kiro.dev/docs/crew/installation/ · https://kiro.dev/docs/crew/features/
- https://builder.aws.com/content/3KF4pPCKiUG99bOrQB2bXlKn9CD/getting-started-with-kiro-crew (launch via `kiro-cli crew`, ASSERTED from search snippet)

## People likely present
- Unknown. No source names the AWS workshop host or any AWS person in Helsinki/Nordics for this event.
  None of the 11 listed judges is tied to AWS by any source found. Do not guess; ask at 13:00.
- Pattern elsewhere: AWS Startups Kiro workshops are run by Startup Solutions Architects (e.g. Paris, Station F)
  (VERIFIED, https://aws.amazon.com/startups/events/hands-on-workshop-agentic-ai-driven-development-with-kiro).

## What they have rewarded
- No judging record found. Their "Unicorn Day 2025 Hackathon" was "Agentic coding with AWS: build in under 3 hours" with
  Builder ID + Kiro as prep (ASSERTED, search summary of https://aws.amazon.com/startups/events/unicorn-day-2025-hackathon).
