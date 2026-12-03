# Track: Boat side challenge ("Anti-SaaS, build something absurdly technical")

Owner topic: how we would play the Boat challenge and whether we combine it with the main track. Product facts live in
notes/sponsors/boat.md, the judge in notes/judges/kirill-makarov.md, and the rules in notes/HACKATHON.md.
Written 2026-12-02. VERIFIED = checked that day (stars via `gh api repos/...`). ASSERTED = inferred or unconfirmed.

## 1. What Boat wants
- Rules (VERIFIED, HACKATHON.md): Boat must be the compute. Every claim needs a baseline and a rerunnable script.
  Scoring is 50% depth and 50% explanation plus live demo. Their seeds: sync for agent swarms, VM-per-actor
  simulation, and stack-free inference/db/server beating the standard tool (llama.cpp on CPU).
- Blog themes (VERIFIED via sponsors/boat.md, boat.dev/blog): "full VM per agent, not containers" (2026-08-08);
  OpenFactory, issue to planned, tested, reviewed PR (2026-08-11); a 5-provider sandbox benchmark that Boat funded
  (boat, E2B, Daytona, exe, Islo; 2026-06-30). They like long-lived state, Docker inside, autonomous pipelines,
  and numbers against competitors.
- What Kirill seems to value (ASSERTED): his vibetrader README states its own failures (27.5% accuracy beside a +108%
  backtest), so an honest baseline with stated limits probably beats a hype number.
- Predicted extra sub-prizes (ASSERTED, nothing announced): (a) most VMs forked or highest fan-out;
  (b) best benchmark versus E2B/Daytona-style containers; (c) best use of fork/snapshot; (d) best OpenFactory-style agent pipeline.
  Ask Kirill at the 14:00 workshop.
- Gotchas (VERIFIED, sponsors/boat.md): a fork is a disk fork from the newest snapshot (processes are not
  carried), so stop the source first. The $20 plan allows 12 starts/min. The trial allows 2 sandboxes at once.
  Sync exec times out at 30 s. No GPU. Boat publishes no fork latency, so measuring it is itself a contribution.

## 2. Reference set
Stars from `gh api` on 2026-12-02 (VERIFIED). Only repos with 1000+ stars are listed.
YC status: not confirmed by any source I read for E2B, Daytona, Modal or Morph, so treat all of it as ASSERTED or unknown.
Morph's public SDK repo has 3 stars, so it is excluded. The search turned up Blaxel as YC S25 (ASSERTED, vendor blog).

Sandboxes / VMs
- E2B, Firecracker-based agent sandboxes: https://github.com/e2b-dev/E2B, 15,102
- Daytona, elastic infrastructure for running AI-generated code: https://github.com/daytonaio/daytona, 71,216
- Modal examples (Modal's SDK repo has only 543 stars): https://github.com/modal-labs/modal-examples, 1,298
- Firecracker, the microVM VMM under most of these: https://github.com/firecracker-microvm/firecracker, 38,313
- Cloud Hypervisor, a Rust VMM: https://github.com/cloud-hypervisor/cloud-hypervisor, 6,607
- microsandbox, local-first microVM runtime: https://github.com/superradcompany/microsandbox, 9,291
- libkrun, VM-based process isolation library: https://github.com/libkrun/libkrun, 2,990
- gVisor, application kernel: https://github.com/gvisor/gvisor, 20,190
- Kata Containers: https://github.com/kata-containers/kata-containers, 9,260
- cua, computer-use sandboxes and benchmarks: https://github.com/trycua/cua, 33,771

Unikernels
- Unikraft: https://github.com/unikraft/unikraft, 3,953
- nanos / ops: https://github.com/nanovms/ops, 1,535

Agent swarms / parallel agents
- OpenHands: https://github.com/OpenHands/OpenHands, 94,753
- ruflo (formerly claude-flow), multi-agent swarms on Claude Code: https://github.com/ruvnet/ruflo, 82,775
- AutoGen: https://github.com/microsoft/autogen, 61,966
- CrewAI: https://github.com/crewAIInc/crewAI, 61,441
- OpenAI Swarm (educational): https://github.com/openai/swarm, 22,195
- SWE-agent: https://github.com/SWE-agent/SWE-agent, 20,910
- AI-Scientist, parallel experiment tree: https://github.com/SakanaAI/AI-Scientist, 15,067

Sandbox / agent benchmarks
- SWE-bench: https://github.com/SWE-bench/SWE-bench, 6,282
- Terminal-Bench (v1): https://github.com/harbor-framework/terminal-bench-1, 2,630

CPU inference (the "beat llama.cpp" target)
- llama.cpp: https://github.com/ggml-org/llama.cpp, 137,012
- BitNet (bitnet.cpp, 1-bit CPU kernels): https://github.com/microsoft/BitNet, 42,587
- llamafile (CPU matmul speedups): https://github.com/mozilla-ai/llamafile, 26,763
- ik_llama.cpp (faster quants, fork): https://github.com/ikawrakow/ik_llama.cpp, 3,462
- T-MAC (LUT low-bit CPU inference): https://github.com/microsoft/T-MAC, 1,012
- A May 2026 bake-off found no engine cleanly beating stock llama.cpp on CPU, with ik_llama.cpp closest (ASSERTED):
  https://deemwar-products.github.io/llama-cpu-benchmarks/article-engines

Fork-based / tree search
- Tree of Thoughts: https://github.com/princeton-nlp/tree-of-thought-llm, 6,092
- LATS (Language Agent Tree Search) has 868 stars, below the cutoff, so it is listed only as a pointer: https://github.com/andyz245/LanguageAgentTreeSearch
- Found no 1000+ repo that does tree search over VM snapshots. That is the gap Boat's fork could fill (ASSERTED).

## 3. "Absurdly technical" winners with measured baselines
- Not found. One web search found no hackathon winner with a documented baseline-beating CPU or infra result.
  Nothing is invented here. The closest public analogues are personal projects, not winners (dev.to "zero-dependency C LLM engine" posts).
- Open: Kirill reportedly won a Mistral hackathon (ASSERTED, see judge note); the project is unknown.

## 4. Idea seeds: main track (CREEM + Keenable central) plus a Boat fleet
These are our ideas, not sourced. Each one names the baseline we would measure and script.
1. **Fork-search Pricing Lab.** Keenable pulls competitor prices. Boat forks N VMs from one warmed snapshot, and each runs
   a simulated buyer population against a candidate tier set. The winning tiers are created in the CREEM sandbox.
   Baseline: wall-clock and cost of N cold `boat new` runs versus N forks of the warmed snapshot. Second baseline: a sequential single-VM sweep.
2. **Payments-PR factory (OpenFactory-style).** Fork one VM per candidate repo or per strategy to add CREEM checkout plus webhooks,
   run the tests in each fork, and keep the winner. Keenable fetches the CREEM and framework docs.
   Baseline: pass rate and time for 1 agent versus k forked attempts (best-of-k), at equal dollars.
3. **Agents selling to agents, VM-per-actor market.** Each actor VM buys data (Keenable queries) from other actors and pays per
   request in CREEM credits, over the network. Baseline: transactions per second and latency as actors scale 2 to 100, against one
   process simulating all actors.
4. **Swarm sync for research agents.** Many forked VMs crawl and search with Keenable and merge findings through a CRDT/disk-diff
   layer. Output is a paid report sold via CREEM. Baseline: merge time and duplicate-query rate against naive shared-folder rsync.
5. **CPU-only paid inference API.** Serve a small model on an xlarge VM with a tuned engine. Keenable grounds the answers, and CREEM meters per-token billing.
   Baseline: tokens/s against stock llama.cpp on the same VM (llama-bench, same model and quant). This is the hardest win: the bake-off above suggests stock llama.cpp is hard to beat.

Decision needed (team, Q-001): whether to enter Boat at all, and which seed. Credits and plan limits must come from Kirill
before any fleet larger than 2 VMs (trial cap).
