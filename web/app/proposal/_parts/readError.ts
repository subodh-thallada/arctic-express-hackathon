// api.ts throws "<path>: <status> <body>"; the person should read the body's message, not the plumbing.
export function readError(e: unknown): string {
  const raw = e instanceof Error ? e.message : String(e);
  const m = raw.match(/^\/\S*: \d{3} ([\s\S]*)$/);
  const body = (m ? m[1] : raw).trim();
  try {
    const j = JSON.parse(body) as { error?: unknown; message?: unknown; detail?: unknown };
    const v = j.error ?? j.message ?? j.detail;
    if (typeof v === "string" && v) return v;
  } catch {
    /* plain text body */
  }
  return body || "Something went wrong.";
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
