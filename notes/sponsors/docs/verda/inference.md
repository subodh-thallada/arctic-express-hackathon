<!-- Source: https://docs.verda.com/inference/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Call open models on Verda through an OpenAI-compatible API. Enable a model, create an API key, and pay per token from your project balance."
revision_date: 01.12.2026
---

# Inference

Verda Inference is the easiest way to use open models on Verda. The API is OpenAI-compatible: if you already use an OpenAI client, point it at Verda's base URL and use your Verda API key.

!!! note "Preview"
    Verda Inference is in **preview**. It's live and ready for real workloads. We're defining **SLAs** and **SLOs** for uptime and performance, usage limits apply, and details may change before general availability. Send feedback through the chat in the [Console](https://console.verda.com/).

## Quickstart

<div class="grid cards" markdown>

- :verda-inference: **Quickstart**

    ---

    Enable a model, create an API key, and make your first call.

    [:octicons-arrow-right-24: Quickstart](https://docs.verda.com/inference/quickstart/)

- :verda-container: **Models**

    ---

    The models you can call, their model IDs, and how to enable them.

    [:octicons-arrow-right-24: Models](https://docs.verda.com/inference/models/)

- :verda-code: **OpenAI compatibility**

    ---

    Use the OpenAI SDKs with Verda: streaming, reasoning output, and errors.

    [:octicons-arrow-right-24: OpenAI compatibility](https://docs.verda.com/inference/openai-compatibility/)

- :verda-terminal: **Coding agents**

    ---

    Use Verda models in OpenCode and Pi Coder.

    [:octicons-arrow-right-24: Coding agents](https://docs.verda.com/inference/coding-agents/)

</div>

## Models

| Model | Provider | Model ID |
|-------|----------|----------|
| [Kimi K3.1 Pro](https://docs.verda.com/inference/models/kimi-k3-1-pro/) | Moonshot AI | `kimi-k3-1-pro` |
| [DeepSeek V4.1 Flash 1017](https://docs.verda.com/inference/models/deepseek-4-1-flash-1017/) | DeepSeek | `deepseek-4-1-flash-1017` |
| [GLM 5.4](https://docs.verda.com/inference/models/glm-5-4/) | Z.ai | `glm-5-4` |

You'll find the full list, with prices and live status, under **Inference > Models** in the [Console](https://console.verda.com/).

## Rate limits

Each project has its own requests-per-minute and tokens-per-minute limits for each model. See [Rate limits](https://docs.verda.com/inference/rate-limits/).

## Where it runs

Models run on Verda GPUs in our datacenters in Europe. Each model's page lists the country it runs in.

## Pricing

You pay per token, from your project balance:

- **Input**: the tokens you send.
- **Cached input**: input tokens that repeat the start of a recent request, such as an agent resending its history. They cost less on models that offer a cached input price. Caching is automatic, and context stays cached for up to 2 hours.
- **Output**: the tokens the model generates, including reasoning.

Each model's page in the Console shows its prices per 1M tokens, in your billing currency. Every model runs on the Standard tier.

Requests that fail or are interrupted, including timeouts, client disconnects and streams that end early, aren't charged.

Your project needs a balance of at least $1 to enable a model. The minimum top-up is $20. If the balance runs low, inference is paused until you [top up](https://docs.verda.com/account/billing/pricing-and-billing/#topping-up-in-the-console). You can follow token usage under **Inference > Usage** and costs under **Billing > Billing history > Inference**.

## When to use something else

- **Your own or fine-tuned model**: deploy it on [serverless containers](https://docs.verda.com/serverless-containers/).
- **Your own serving stack, steady high volume or full control**: use [GPU instances](https://docs.verda.com/instances/create-an-instance/) or [Instant Clusters](https://docs.verda.com/clusters/).

## Terms

Inference is covered by the [Terms of Service](https://verda.com/terms-and-conditions), including the AI Terms of Service in Schedule 5, and by each model's own license, linked from its model page. The [Privacy Policy](https://verda.com/privacy-policy) explains how we handle personal data. For how we handle data sent to Inference, including training, retention, subprocessors and certifications, see [AI inference and models](https://trust.verda.com/faq#ai-inference-and-models) in the Trust Center.
