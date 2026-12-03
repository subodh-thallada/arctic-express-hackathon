import { NextResponse } from "next/server";

// The notch is a local app; browsers on localhost may call these routes too, nothing else.
export function cors(req: Request, res: NextResponse) {
  const origin = req.headers.get("origin") ?? "";
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    res.headers.set("Access-Control-Allow-Origin", origin);
    res.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.headers.set("Access-Control-Allow-Headers", "Content-Type");
  }
  return res;
}
export const json = (req: Request, body: unknown, status = 200) => cors(req, NextResponse.json(body, { status }));
export const preflight = (req: Request) => cors(req, new NextResponse(null, { status: 204 }));
export async function body(req: Request): Promise<Record<string, unknown>> {
  try {
    return (await req.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}
