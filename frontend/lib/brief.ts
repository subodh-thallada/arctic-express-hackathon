// One insight row says one thing: a label and a few words. Applied to every insight, from the sample or the
// backend, so a long sentence can never stretch its stack; the full text stays available as the tooltip.
const MAX_WORDS = 5;
const MAX_CHARS = 40;

export function brief(text: string): string {
  const t = text.trim().replace(/\s+/g, " ");
  const m = /^([A-Z][A-Za-z -]{0,24}):\s+(.+)$/.exec(t);
  const label = m ? `${m[1]}: ` : "";
  const rest = m ? m[2] : t;
  // The first clause: up to a sentence end, a colon, a semicolon or a dash.
  let clause = rest.split(/[.;:](?:\s|$)| [-–—] /)[0].replace(/[.,]+$/, "").trim();
  if (m) clause = clause.split(" ").slice(0, MAX_WORDS).join(" ").replace(/[,]+$/, "");
  let out = label + clause;
  while (out.length > MAX_CHARS && out.includes(" ")) out = out.slice(0, out.lastIndexOf(" ")).replace(/[,]+$/, "");
  return out.slice(0, MAX_CHARS);
}
