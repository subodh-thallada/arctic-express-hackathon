# Verda (formerly DataCrunch) quickstart (offline)

Fetched 2026-12-02. Copied from the cited pages. Full index: [INDEX.md](INDEX.md). REST API spec: [openapi.json](openapi.json) (https://api.verda.com/v1/openapi.json; human docs at https://api.verda.com/v1/docs).

## Managed inference — [inference-quickstart.md](inference-quickstart.md), [inference-openai-compatibility.md](inference-openai-compatibility.md)
Needs project balance >= $1 (minimum top-up $20). Enable a model in Console > Inference > Models; the API key is shown once.
```bash
OPENAI_BASE_URL=https://inference.verda.com/v1
OPENAI_API_KEY=<your key>
curl -X POST "https://inference.verda.com/v1/chat/completions" \
  -H "Authorization: Bearer <your key>" -H "Content-Type: application/json" \
  -d '{"model":"kimi-k3-1-pro","messages":[{"role":"user","content":"hi"}],"max_tokens":8192}'
```
Endpoints: `POST /v1/chat/completions`, `POST /v1/responses`, `POST /v1/messages` (Anthropic), `POST /v1/messages/count_tokens`, `GET /v1/models`. Anthropic compat: inference-anthropic-compatibility.md. Coding agents setup: inference-coding-agents.md.

## Models — [inference-models.md](inference-models.md)
| Model | Provider | Model ID |
|---|---|---|
| Kimi K3.1 Pro | Moonshot AI | `kimi-k3-1-pro` |
| DeepSeek V4.1 Flash 1017 | DeepSeek | `deepseek-4-1-flash-1017` |
| GLM 5.4 | Z.ai | `glm-5-4` |

"Prices, rate limits and live status are on each model's page in the Console." `GET /v1/inference/models` (management API) lists models with prices.

## Rate limits — [inference-rate-limits.md](inference-rate-limits.md)
Tier 1: 60 RPM / 3,000,000 TPM for each of the three models; higher tiers in the file.

## CLI — [developer-tools-verda-cli.md](developer-tools-verda-cli.md), [developer-tools-verda-cli-quickstart.md](developer-tools-verda-cli-quickstart.md), [github-verda-cli-readme.md](github-verda-cli-readme.md)
```bash
curl -sSL https://raw.githubusercontent.com/verda-cloud/verda-cli/main/scripts/install.sh | sh
brew install verda-cloud/tap/verda-cli
verda auth login
```
Reference pages: developer-tools-verda-cli-reference-*.md (instances, storage, cost-and-status, mcp-server, skills ...).

## Python SDK — [github-sdk-python-readme.md](github-sdk-python-readme.md) (github.com/verda-cloud/sdk-python)
API credentials: [account-account-and-access-api-credentials.md](account-account-and-access-api-credentials.md). Quotas: account-account-and-access-quotas.md.

## Serverless containers — serverless-containers*.md (start with serverless-containers-quickstart.md)
## GPU instances — instances*.md (create: instances-create-an-instance.md)
## Pricing — [account-billing-pricing-and-billing.md](account-billing-pricing-and-billing.md) links out to https://verda.com/pricing for GPU prices (not captured offline).
