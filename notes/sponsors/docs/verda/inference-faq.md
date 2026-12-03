<!-- Source: https://docs.verda.com/inference/faq/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Answers to common questions about Verda Inference: API keys, model IDs, errors, streaming usage, rate limits and where models run."
revision_date: 26.11.2026
---

# FAQ

## Getting started

### What does preview mean?

Verda Inference is live and ready for real workloads. During the **preview**, we're defining **SLAs** and **SLOs** for uptime and performance, usage limits apply, and details may change before general availability.

### Which key do I use for inference requests?

Use an [inference API key](https://docs.verda.com/account/account-and-access/api-credentials/#inference-api-keys), sent as `Authorization: Bearer <your key>` to `https://inference.verda.com`. Cloud API credentials are for the Verda API at `https://api.verda.com`, such as [managing models](https://docs.verda.com/inference/models/#model-access-management).

### What do I send as `model`?

The model ID from the model's page, for example `kimi-k3-1-pro`. See [Model IDs](https://docs.verda.com/inference/models/#model-ids).

### I get `403 subscription_required`

The model isn't enabled for your project. Click **Enable** on the model's page. See [Enable a model](https://docs.verda.com/inference/models/#enable-a-model).

### How much balance do I need?

At least $1 in your project balance to enable a model. The minimum top-up is $20.

### I get `402`, or the Console says inference is paused

Your project balance is too low. Top up, and inference continues. See [Topping up in the console](https://docs.verda.com/account/billing/pricing-and-billing/#topping-up-in-the-console).

### I get `429`

You reached a rate limit, or the model is busy. Wait for the `Retry-After` time, then retry. See [Handling 429 errors](https://docs.verda.com/inference/rate-limits/#handling-429-errors).

### My streamed responses have no `usage`

Add `"stream_options": {"include_usage": true}` to the request. The last chunk then carries `usage`. See [Streaming](https://docs.verda.com/inference/openai-compatibility/#streaming).

### My request times out

A request without streaming times out after 60 seconds. A streamed response can run for up to 20 minutes, so stream long generations. See [Timeouts](https://docs.verda.com/inference/openai-compatibility/#timeouts).

### Am I charged for failed requests?

No. Requests that fail or are interrupted, including timeouts, client disconnects and streams that end early, aren't charged.

### How are reasoning tokens billed?

As output tokens. See [Reasoning](https://docs.verda.com/inference/openai-compatibility/#reasoning).

### Why is `content` empty?

The model used all of `max_tokens` while reasoning, before it could answer, so `finish_reason` is `length`. Raise `max_tokens`, or set a lower `reasoning_effort`. See [Reasoning](https://docs.verda.com/inference/openai-compatibility/#reasoning).

## Data and security

### How do you handle my prompts and responses?

The Trust Center answers this, including model training, data retention, subprocessors and certifications. See [AI inference and models](https://trust.verda.com/faq#ai-inference-and-models).

## Models and usage

### Where do the models run?

On Verda GPUs in our datacenters in Europe. Each model's page lists the country.

### Can I get higher rate limits?

Yes. Request a higher rate limit tier from the model's page in the Console, or ask for custom limits for a model. See [Move to a higher tier](https://docs.verda.com/inference/rate-limits/#move-to-a-higher-tier).

### Can I use embeddings, fine-tuning or batch requests?

Not at the moment. Verda Inference serves Chat Completions, Responses and the Anthropic Messages API. See [OpenAI compatibility](https://docs.verda.com/inference/openai-compatibility/#endpoints) and [Anthropic compatibility](https://docs.verda.com/inference/anthropic-compatibility/#endpoints).

### Can I use my own or a fine-tuned model?

Not on Verda Inference. Deploy it on [serverless containers](https://docs.verda.com/serverless-containers/), or run your own stack on [GPU instances](https://docs.verda.com/instances/create-an-instance/).

### Where do I get help or send feedback?

Use the chat in the [Console](https://console.verda.com/), or see [Support](https://docs.verda.com/start-here/support/).
