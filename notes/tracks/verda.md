# Verda side challenge: prediction, references, idea seeds

Owner topic: how to win the Verda side challenge while still scoring on the main track. Sponsor facts
live in notes/sponsors/verda.md, and judge facts in notes/judges/klaus-julin.md. Written 2026-12-02.
VERIFIED = checked that day (gh API or fetched page). ASSERTED = search summary or our own inference.

## 1. Predicted brief and criteria (ASSERTED, our inference; the brief is unpublished)

The real brief comes at the 09:00 reveal and the 15:00 workshop. **Missing fact:** the brief itself. Stop and recheck this section once it is out.
Evidence we inferred from:
- Verda's blog push from Nov to Dec 2026 is Verda Inference: Kimi K3.1 Pro (agentic, long context), DeepSeek V4.1 Flash (1M ctx, $0.15/M in), and
  GLM-5.4 (multimodal, "design/screenshot-to-app agents", post dated 2026-12-02, the day before the event). VERIFIED in the sponsor note.
- Past events: AaltoAI AI for Good partner, a GPU programming workshop, Finland Agentics x DataCrunch meetup, GPU credits at Junction 2026, and
  tech partner at the AI Engine Hackathon in Warsaw. ASSERTED, sources https://luma.com/iv0z2y1x and https://verda.com/blog/verda-datacrunch-monthly-digest-october-edition
- Judge Klaus Julin builds agents. His test is "try removing the agent", and he cares about sandboxing and security (judge note).

Likely criteria, best guess:
1. Real, central use of Verda. Most likely that means Verda Inference, which is new and which they want people to use. Serverless containers or GPUs would be a bonus.
2. An agent that does the work, so removing it breaks the process. Show the multi-step tool use.
3. An EU sovereignty or data-residency angle, which is the Slush message "Europe's AI needs European compute".
4. Possibly the newest feature: GLM-5.4 multimodal, such as screenshot or design to app.
5. Demo that runs, plus cost awareness. Show tokens and € per run.

## 2. References (VERIFIED: stars via `gh api` on 2026-12-02; YC batch from ycombinator.com/companies search result)

Open-weight serving
- vLLM, a high-throughput LLM serving engine. https://github.com/vllm-project/vllm, 98,036 stars
- SGLang, a serving framework for LLMs and multimodal models. https://github.com/sgl-project/sglang, 39,297 stars
- Ollama (YC W21), runs open models locally. https://github.com/ollama/ollama, 188,844 stars
- llama.cpp, LLM inference in C/C++. https://github.com/ggml-org/llama.cpp, 137,012 stars
- HF Text Generation Inference. https://github.com/huggingface/text-generation-inference, 10,876 stars
- SkyPilot, runs AI workloads across clouds and GPUs. https://github.com/skypilot-org/skypilot, 10,918 stars

Sovereign / EU AI
- mistral-inference, the official inference library for Mistral's open models (Mistral is a French company). https://github.com/mistralai/mistral-inference, 10,821 stars
- No other EU-sovereignty repo with 1000+ stars was verified. Not searched further.

Fine-tuning on a budget
- Unsloth (YC S24), fast and low-VRAM fine-tuning and RL. https://github.com/unslothai/unsloth, 80,639 stars
- LlamaFactory, unified fine-tuning of 100+ LLMs and VLMs. https://github.com/hiyouga/LlamaFactory, 76,356 stars
- OpenPipe ART (OpenPipe is YC S23, acquired), GRPO RL for multi-step agents. https://github.com/OpenPipe/ART, 10,903 stars
- OpenPipe, turns prompts into cheap fine-tuned models. https://github.com/OpenPipe/OpenPipe, 2,838 stars
- TRL (Hugging Face), RL and fine-tuning trainers. https://github.com/huggingface/trl, 19,889 stars
- Axolotl, config-driven fine-tuning. https://github.com/axolotl-ai-cloud/axolotl, 12,763 stars

Multimodal screenshot-to-app
- screenshot-to-code, turns a screenshot into HTML/Tailwind/React. https://github.com/abi/screenshot-to-code, 81,547 stars
- make-real (tldraw), turns a drawn UI into a working app. https://github.com/tldraw/make-real, 5,407 stars
- InternVL, an open multimodal model family. https://github.com/OpenGVLab/InternVL, 10,177 stars

## 3. Winning hackathon projects on open-weight models / GPU clouds (thin evidence)

- Verda's own ML engineers (team Revontuli) won the 1X World Model Challenge, first in compression and sampling, on Verda Instant Clusters.
  This is self-reported, so ASSERTED: https://verda.com/blog/verda-datacrunch-monthly-digest-october-edition
- LlamaCon Hackathon (Meta, 2025): a 3rd-place team built a QA dataset and fine-tuned Llama 4 Maverick on credits from Lambda and Nebius. ASSERTED: https://ai.meta.com/blog/llamacon-hackathon/
- Noetic x Nebius (London): the winner built an AI driving-test simulator on open-weight models via Nebius Token Factory. ASSERTED (search summary).
- HF Build Small Hackathon (2026): entries had to use a fine-tuned model published on HF, and prizes included Modal credits. ASSERTED: https://huggingface.co/organizations/build-small-hackathon
- Pattern across these: a small, specific task, an open model adapted to it with data or fine-tuning, and a live demo. No project lists were read in full.

## 4. Idea seeds (ours, unsourced), using Verda Inference as the model and CREEM + Keenable at the core

1. **Screenshot-to-paywall agent.** Upload a SaaS screenshot. GLM-5.4 reads the features, Keenable searches competitor pricing,
   and Kimi K3.1 Pro proposes tiers and creates them in the CREEM sandbox. It returns a working checkout link. This hits the newest Verda feature and CREEM's Pricing Lab idea.
2. **EU-resident "add payments to my repo" agent.** Kimi K3.1 Pro on Verda reads the repo with 1M-ctx DeepSeek for big codebases,
   uses Keenable for the CREEM docs, and opens a PR with checkout and webhooks. The code never leaves EU infrastructure, which is the pitch to GDPR-bound EU teams.
3. **Pay-per-request sovereign research API.** An agent sells EU-hosted web research (Keenable search + DeepSeek Flash long-context synthesis)
   to other agents, billed per call in CREEM credits. The margin math is cheap because Flash costs $0.15/M in.
4. **Competitor price-watch with Time Machine.** Keenable history plus DeepSeek V4.1 Flash with 1M ctx diffs competitors' pricing pages over time. The agent
   then proposes and runs CREEM discount experiments on its own. Removing the agent stops the loop, which answers Klaus's test.
5. **Compliance-checked checkout builder.** GLM-5.4 reads a merchant's product photos or landing page and Keenable checks EU rules
   (VAT, consumer law). The agent then sets up CREEM products with the right tax settings and flags risky claims. Sovereignty is the core of the product.

Shared demo rule: show the Verda base URL and model id, plus the per-run token cost, on screen. Warm the endpoint before pitching.
