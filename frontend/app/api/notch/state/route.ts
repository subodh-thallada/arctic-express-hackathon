import { readState } from "@/lib/notch-store";
import { json, preflight } from "../cors";

export const dynamic = "force-dynamic";
// Bundled marks are paths on this app; the notch gets them as full URLs.
const abs = (req: Request, u: string | null) => (u && u.startsWith("/") ? new URL(u, req.url).toString() : u);
export function GET(req: Request) {
  const s = readState();
  return json(req, {
    ...s,
    company: s.company && { ...s.company, logoUrl: abs(req, s.company.logoUrl) },
    sources: s.sources.map((x) => ({ ...x, logoUrl: abs(req, x.logoUrl) })),
  });
}
export const OPTIONS = preflight;
