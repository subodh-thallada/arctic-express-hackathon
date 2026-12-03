<!-- Source: https://docs.verda.com/inference/rate-limits/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "How Verda Inference rate limits work: rate limit tiers and their limits for each model, the rate limit headers on every response, handling 429 errors, and getting higher limits."
revision_date: 01.12.2026
---

# Rate Limits

Rate limits keep the models fast for everyone. They cap how much each project can send to each model:

- **Requests per minute (RPM)**: how many requests you can send in a minute.
- **Tokens per minute (TPM)**: how many tokens you can use in a minute, input and output together.

Limits are set for each model you enable in a project, so each model is counted separately and projects don't share limits. They reset at the start of every minute.

When a request starts, it reserves its input tokens plus its `max_tokens` against your TPM. The tokens it doesn't use are returned when it finishes.

## Rate limit tiers

Your limits depend on your account's rate limit tier. The tier is set for your whole account, not for each model: all your models and projects share it. New accounts start on Tier 1, and each tier above it raises the limits of every model.

When you enable a model, it gets the limits of your tier, in every project of your account. When your tier changes, the models you've enabled move to the new limits.

| Rate limit tier | Model | RPM | TPM |
|-----------------|-------|----:|----:|
| Tier 1 | Kimi K3.1 Pro | 60 | 3,000,000 |
| | DeepSeek V4.1 Flash 1017 | 60 | 3,000,000 |
| | GLM 5.4 | 60 | 3,000,000 |
| Tier 2 | Kimi K3.1 Pro | 150 | 6,000,000 |
| | DeepSeek V4.1 Flash 1017 | 300 | 10,000,000 |
| | GLM 5.4 | 150 | 6,000,000 |
| Tier 3 | Kimi K3.1 Pro | 300 | 10,000,000 |
| | DeepSeek V4.1 Flash 1017 | 500 | 50,000,000 |
| | GLM 5.4 | 300 | 10,000,000 |
| Tier 4 | Kimi K3.1 Pro | 500 | 20,000,000 |
| | DeepSeek V4.1 Flash 1017 | 750 | 100,000,000 |
| | GLM 5.4 | 500 | 20,000,000 |

These limits are the maximum usage allowed, not a guaranteed minimum, and the full limit may not be available at all times. We may change the limits of any tier.

### Move to a higher tier

Open the model's page under **Inference > Models** in the [Console](https://console.verda.com/) and click **Upgrade** next to your limits, or go to **Account settings > Quotas** and click **Request increase** next to **Rate limits**. Tell us what you're building and the traffic you expect. Requests are typically reviewed within one business day. You can follow your request with **View request** on the model's page, or under **Account settings > Quotas > Requests & activity**. When we approve it, your account moves to the next tier and every model you've enabled gets its limits.

If you need more than Tier 4, we can set custom limits for a model. [Contact support](https://docs.verda.com/start-here/support/) with the model and the limits you need, and tell us about your workload:

- what you're building
- your average and peak RPM and TPM
- typical input and output tokens per request
- when you expect to reach that traffic

We review each request case by case.

## Check your current limits

Every response includes headers with your limits for the model, what's left in the current minute, and when the limits reset:

| Header | What it tells you |
|--------|-------------------|
| `x-ratelimit-limit-requests` | Your RPM limit |
| `x-ratelimit-remaining-requests` | Requests left in the current minute |
| `x-ratelimit-reset-requests` | Time until the request limit resets, for example `12s` |
| `x-ratelimit-limit-tokens` | Your TPM limit |
| `x-ratelimit-remaining-tokens` | Tokens left in the current minute |
| `x-ratelimit-reset-tokens` | Time until the token limit resets |

## Handling 429 errors

When you go over a limit, the API returns `429` with the code `rate_limit_exceeded` and a `Retry-After` header with the number of seconds to wait. A busy model can also return `429` while you're within your limits.

To handle `429` well:

1. **Back off and retry.** Wait for `Retry-After`. Without it, wait 1 second before the first retry and double the wait each time, with some random jitter.
2. **Control concurrency.** Send requests through a queue or a semaphore, so you never send more at once than your limits allow.
3. **Combine small requests.** Where you can, send fewer, larger requests instead of many small ones. This uses less of your RPM.
4. **Keep `max_tokens` realistic.** It reserves TPM until the request finishes, so a value close to what you need leaves room for more requests.
