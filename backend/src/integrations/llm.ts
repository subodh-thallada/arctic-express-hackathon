/**
 * Structured LLM calls: one function tool, its JSON arguments returned as data.
 * Verda Inference is the default (EU-hosted open models, OpenAI-compatible, always streamed because unstreamed
 * requests are cut at 60 s); the Anthropic Messages API is the fallback when Verda fails or has no key.
 */
import { config } from "../config";
import { sleep } from "../util";

export type Tier = "heavy" | "fast";

export interface StructuredRequest {
  tier: Tier;
  system: string;
  user: string;
  toolName: string;
  toolDescription?: string;
  schema: Record<string, unknown>;
  maxTokens?: number;
  /** Return an error string to retry with that feedback. */
  validate?: (data: unknown) => string | null;
}

export interface StructuredResult<T> {
  data: T;
  provider: "verda" | "anthropic";
  model: string;
  tokensIn: number;
  tokensOut: number;
  ms: number;
}

export class LlmError extends Error {}

let active = 0;
const waiters: (() => void)[] = [];
async function acquire() {
  if (active >= config.llm.concurrency) await new Promise<void>((r) => waiters.push(r));
  active++;
}
function release() {
  active--;
  waiters.shift()?.();
}

export function llmConfigured(): boolean {
  return Boolean(config.llm.verdaKey || config.llm.anthropicKey);
}

export async function callStructured<T>(req: StructuredRequest): Promise<StructuredResult<T>> {
  const order: ("verda" | "anthropic")[] = [];
  if (config.llm.provider === "verda" && config.llm.verdaKey) order.push("verda");
  if (config.llm.anthropicKey) order.push("anthropic");
  if (config.llm.provider === "anthropic" && config.llm.verdaKey) order.push("verda");
  if (!order.length) throw new LlmError("No LLM key configured (VERDA_API_KEY or ANTHROPIC_API_KEY)");

  let last: unknown;
  for (const provider of order) {
    try {
      return await withRetries<T>(provider, req);
    } catch (err) {
      last = err;
      console.warn(`[llm] ${provider} failed: ${(err as Error).message.slice(0, 200)}`);
    }
  }
  throw last instanceof Error ? last : new LlmError(String(last));
}

async function withRetries<T>(provider: "verda" | "anthropic", req: StructuredRequest): Promise<StructuredResult<T>> {
  const started = Date.now();
  let nudge = "";
  let maxTokens = req.maxTokens ?? 4000;
  let lastErr = "unknown";
  for (let attempt = 1; attempt <= 3; attempt++) {
    await acquire();
    let raw: RawCall;
    try {
      raw = provider === "verda" ? await verdaCall(req, maxTokens, nudge) : await anthropicCall(req, maxTokens, nudge);
    } catch (err) {
      release();
      lastErr = (err as Error).message;
      const status = (err as { status?: number }).status ?? 0;
      if (status && status < 500 && status !== 408 && status !== 429) throw err;
      await sleep(1500 * attempt * attempt);
      continue;
    }
    release();
    const parsed = raw.args !== undefined ? parseJson(raw.args) : extractJson(raw.text);
    if (raw.truncated && maxTokens < 16000) {
      maxTokens = Math.round(maxTokens * 1.8);
      nudge = "\n\nYour previous answer was cut off. Be more concise but complete.";
      lastErr = "truncated";
      continue;
    }
    if (parsed && typeof parsed === "object") {
      const invalid = req.validate?.(parsed) ?? null;
      if (!invalid) {
        return { data: parsed as T, provider, model: raw.model, tokensIn: raw.tokensIn, tokensOut: raw.tokensOut, ms: Date.now() - started };
      }
      lastErr = invalid;
      nudge = `\n\nYour previous answer was rejected: ${invalid}. Call \`${req.toolName}\` again with a corrected, complete result.`;
    } else {
      lastErr = `model did not call ${req.toolName}`;
      nudge = `\n\nYou MUST call the \`${req.toolName}\` function with valid JSON. Plain text is discarded.`;
    }
  }
  throw new LlmError(`${provider}: ${lastErr}`);
}

interface RawCall {
  args?: string;
  text: string;
  truncated: boolean;
  model: string;
  tokensIn: number;
  tokensOut: number;
}

function instruction(req: StructuredRequest, nudge: string) {
  return `${req.user}\n\nRespond by calling the \`${req.toolName}\` function exactly once with the complete result as valid JSON.${nudge}`;
}

async function verdaCall(req: StructuredRequest, maxTokens: number, nudge: string): Promise<RawCall> {
  const model = req.tier === "heavy" ? config.llm.verdaHeavy : config.llm.verdaFast;
  const forceTool = !/^glm/i.test(model);
  const res = await fetch(`${config.llm.verdaBaseUrl}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.llm.verdaKey}`, "Content-Type": "application/json", Accept: "text/event-stream" },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      stream: true,
      stream_options: { include_usage: true },
      messages: [
        { role: "system", content: req.system },
        { role: "user", content: instruction(req, nudge) },
      ],
      tools: [{ type: "function", function: { name: req.toolName, description: req.toolDescription ?? "Submit the result.", parameters: req.schema } }],
      tool_choice: forceTool ? { type: "function", function: { name: req.toolName } } : "auto",
      reasoning_effort: req.tier === "heavy" ? "low" : "none",
    }),
    signal: AbortSignal.timeout(config.llm.timeoutMs),
  });
  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => "");
    throw Object.assign(new LlmError(`Verda ${res.status}: ${text.slice(0, 300)}`), { status: res.status });
  }
  const out: RawCall = { text: "", truncated: false, model, tokensIn: 0, tokensOut: 0 };
  let args = "";
  let sawTool = false;
  const decoder = new TextDecoder();
  let buf = "";
  const handle = (line: string) => {
    if (!line.startsWith("data:")) return;
    const data = line.slice(5).trim();
    if (!data || data === "[DONE]") return;
    let chunk: {
      error?: { message?: string };
      usage?: { prompt_tokens?: number; completion_tokens?: number };
      choices?: { finish_reason?: string | null; delta?: { content?: string | null; tool_calls?: { function?: { arguments?: string } }[] } }[];
    };
    try {
      chunk = JSON.parse(data);
    } catch {
      return;
    }
    if (chunk.error) throw Object.assign(new LlmError(`Verda stream: ${chunk.error.message}`), { status: 500 });
    if (chunk.usage) {
      out.tokensIn = chunk.usage.prompt_tokens ?? 0;
      out.tokensOut = chunk.usage.completion_tokens ?? 0;
    }
    for (const c of chunk.choices ?? []) {
      if (c.finish_reason === "length") out.truncated = true;
      if (c.delta?.content) out.text += c.delta.content;
      for (const tc of c.delta?.tool_calls ?? []) {
        sawTool = true;
        if (tc.function?.arguments) args += tc.function.arguments;
      }
    }
  };
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let nl: number;
    while ((nl = buf.indexOf("\n")) >= 0) {
      handle(buf.slice(0, nl).trim());
      buf = buf.slice(nl + 1);
    }
  }
  if (buf.trim()) handle(buf.trim());
  if (sawTool) out.args = args;
  return out;
}

async function anthropicCall(req: StructuredRequest, maxTokens: number, nudge: string): Promise<RawCall> {
  const model = req.tier === "heavy" ? config.llm.anthropicHeavy : config.llm.anthropicFast;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": config.llm.anthropicKey, "anthropic-version": "2023-06-01", "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      system: req.system,
      messages: [{ role: "user", content: instruction(req, nudge) }],
      tools: [{ name: req.toolName, description: req.toolDescription ?? "Submit the result.", input_schema: req.schema }],
      tool_choice: { type: "auto", disable_parallel_tool_use: true },
    }),
    signal: AbortSignal.timeout(config.llm.timeoutMs),
  });
  const body = (await res.json().catch(() => ({}))) as {
    error?: { message?: string };
    stop_reason?: string;
    usage?: { input_tokens?: number; output_tokens?: number };
    content?: { type: string; name?: string; input?: unknown; text?: string }[];
  };
  if (!res.ok) throw Object.assign(new LlmError(`Anthropic ${res.status}: ${body.error?.message ?? ""}`), { status: res.status });
  const tool = body.content?.find((b) => b.type === "tool_use" && b.name === req.toolName);
  return {
    args: tool ? JSON.stringify(tool.input) : undefined,
    text: (body.content ?? []).filter((b) => b.type === "text").map((b) => b.text).join("\n"),
    truncated: body.stop_reason === "max_tokens",
    model,
    tokensIn: body.usage?.input_tokens ?? 0,
    tokensOut: body.usage?.output_tokens ?? 0,
  };
}

function parseJson(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return extractJson(s);
  }
}

/** Pull the outermost JSON object out of free text or a fenced block. */
export function extractJson(text: string): unknown {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  for (const c of [fence?.[1], text]) {
    if (!c) continue;
    const start = c.indexOf("{");
    const end = c.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(c.slice(start, end + 1));
      } catch {
        /* next candidate */
      }
    }
  }
  return undefined;
}
