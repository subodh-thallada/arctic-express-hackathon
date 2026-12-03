# Verda (Challenge 2 sponsor)

Owner topic: the Verda sponsor, its product and its challenge. Researched 2026-12-02 by WebSearch/WebFetch.
VERIFIED = read on the linked page that day. ASSERTED = third-party or search summary, not confirmed.

## What it is
- European AI/GPU cloud, **formerly DataCrunch** (confirmed: datacrunch.io says "We are changing our name to Verda"). VERIFIED (https://datacrunch.io, https://verda.com/faq)
- Rename in Nov 2025, headquarters in Helsinki, founded 2020 (some sources say 2018). ASSERTED (CB Insights via search)
- Products: GPU and CPU instances (on-demand, spot, long-term), bare-metal clusters (example: 128x H200), storage, Serverless Containers, Managed Inference. VERIFIED (https://docs.verda.com/resources/services-overview/)
- Clean Nordic power is their positioning. ASSERTED (https://tech.eu/2026/04/24/verda-raises-117m-to-scale-ai-cloud-infrastructure-built-on-clean-nordic-power/)

## Team
- Ruben Bryon, founder and CEO. ASSERTED (search summary of TNW and SiliconANGLE). LinkedIn and X: not found.
- Other staff on LinkedIn (Petteri Koponen, Saana Sairanen, Teemu Mattila) appeared in results under "Verda raised $190M". Their roles are not confirmed. ASSERTED.

## Funding (ASSERTED, press via search, figures differ by outlet)
- Seed of $13M, Oct 2024 (https://verda.com/blog/verda-formerly-datacrunch-usd13-million-seed-funding)
- About $117M (€100M) in debt and equity, Apr 2026, equity led by Lifeline Ventures (https://thenextweb.com/news/verda-117m-funding-lifeline-ventures-ai-cloud)
- €22M loan from the Nordic Investment Bank, Jul 2026
- $189M Series B, 22 Sep 2026, led by Emergence Capital, valuation above $1B (https://siliconangle.com/2026/09/22/european-neocloud-verda-raises-189m-to-build-the-ai-infrastructure-of-tomorrow/)

## Product surface
- Docs: https://docs.verda.com. REST API: https://api.verda.com/v1/docs. SDKs: https://github.com/verda-cloud/sdk-python and https://github.com/verda-cloud/verdacloud-sdk-go. There is also a Verda CLI, plus Terraform and OpenTofu providers. VERIFIED (services overview)

### Managed Inference (VERIFIED, https://docs.verda.com/inference/quickstart/)
- OpenAI-compatible at `https://inference.verda.com/v1`. Auth is a project API key as a Bearer token, created when a model is enabled in the Console and shown once.
- Models named: `kimi-k3-1-pro`, DeepSeek V4.1 Flash, GLM 5.4. DeepSeek V4.1 Flash costs from $0.15 per 1M input tokens (VERIFIED blog headline, https://verda.com/blog).
- Needs a project balance of at least $1, and the minimum top-up is $20. Reasoning tokens are billed as output.
```python
from openai import OpenAI; import os
c = OpenAI(base_url="https://inference.verda.com/v1", api_key=os.environ["VERDA_INFERENCE_API_KEY"])
r = c.chat.completions.create(model="kimi-k3-1-pro", messages=[{"role":"user","content":"hi"}], max_tokens=8192)
print(r.choices[0].message.content or r.choices[0].message.reasoning_content)
```

### Serverless Containers (VERIFIED, https://verda.com/serverless-containers)
- Bring any container image and pick a GPU. Each deployment gets an endpoint with bearer auth, scales to zero, and can scale up to "hundreds of GPUs". Queue-load scaling policies are Instant, Balanced and Cost saver.
- Billed per replica in 10-minute intervals, for active compute only. There are cold starts after idle, with no published timing.

| GPU | VRAM | $/GPU-h |
|---|---|---|
| B300 SXM6 | 268 GB | 14.64 |
| B200 SXM6 | 180 GB | 11.21 |
| H200 SXM5 | 141 GB | 7.902 |
| H100 SXM5 | 80 GB | 6.059 |
| RTX PRO 6000 | 96 GB | 3.345 |
| L40S | 48 GB | 2.287 |

- Spot runs at about 50% of on-demand. Spot instances can be reclaimed seconds after creation (VERIFIED, services overview). A100 is mentioned but unpriced.
- Migration guide from Runpod: https://docs.verda.com/containers/tutorials/migrate-from-runpod/

## Gotchas
- Billing in 10-minute chunks means a 30-second test call bills 10 minutes. Avoid churning replicas during the demo.
- Cold start on the first request after idle: warm the endpoint before pitching.
- Inference keys are shown once. Rate limits and quotas have their own docs pages, which I did not read.
- Instance (VM) pricing was not fetched. Check https://verda.com/pricing.

## What they want
- HACKATHON.md: "Ground Hack only; top 3 share €10,000", with no further rules yet. The workshop is at 15:00. **Missing decision or fact: the actual Verda challenge brief.** Ask at the workshop. Not found online.

## Past hackathons
- Partner of the AaltoAI "AI for Good Hackathon" (https://luma.com/iv0z2y1x). Ran a day-long GPU programming workshop. Co-hosted "Finland Agentics x DataCrunch Meetup #3, the Slush Edition" (https://luma.com/g3sdjm0n). All ASSERTED from search titles. No winners found.

## Ideas (ours, unsourced, pending the brief)
- Use Verda Inference (open models, EU-hosted) as the LLM backend of whatever we build. This is cheap and shows sovereignty.
- Serverless container running a custom or fine-tuned open model with scale-to-zero, showing the cost curve.
- If eligible for both challenges: Boat CPU VMs as the agent swarm, Verda GPUs or inference as the brain.

## Round 4: recent writing (2026-12-02)

VERIFIED (https://verda.com/blog), Sep to Dec 2026:
- 2026-12-02: GLM-5.4 on Verda Inference. Multimodal input for design- or screenshot-to-app agents.
- 2026-11-26: Slush recap, "Europe's AI needs European compute": sovereignty and physical AI.
- 2026-11-24: kernelbench.com GPU profiling with Nsight on Verda.
- 2026-11-13: DeepSeek V4.1 Flash on Verda Inference. 1M context, OpenAI-compatible, from $0.15 per million input tokens.
- 2026-11-09: Junction 2026 presence, with GPU credits.
- 2026-11-04: Verda Inference preview with Kimi K3.1 Pro, aimed at long-context agentic workloads.
- 2026-10-28: Object Storage beta. S3-compatible, all-NVMe, free egress.
- 2026-10-14: Confidential Computing on HGX B300/B200.
- 2026-09-22: raised $189M.
- Earlier posts: Instant clusters (Slurm on Kubernetes), ClusterMAX Bronze, and customer stories (Aleph Alpha, Epsilon Health, ExpressAI).
- Freshest features to use: Verda Inference (Kimi K3.1 Pro, DeepSeek V4.1 Flash, GLM-5.4), Object Storage, Confidential Computing. EU sovereignty is the narrative.
