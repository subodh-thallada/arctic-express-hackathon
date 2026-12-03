import { enqueue } from "@/lib/notch-store";
import { body, json, preflight } from "../cors";

export const dynamic = "force-dynamic";
// A file for the company: JSON {name, text}, or a multipart upload with a "file" field. It becomes a Company
// row on the open canvas, with one insight from its first line.
export async function POST(req: Request) {
  let name = "";
  let text = "";
  if ((req.headers.get("content-type") ?? "").includes("multipart/form-data")) {
    const f = (await req.formData()).get("file");
    if (f && typeof f !== "string") {
      name = f.name;
      text = /\.(md|txt)$/i.test(f.name) ? await f.text() : "";
    }
  } else {
    const b = await body(req);
    name = typeof b.name === "string" ? b.name : "";
    text = typeof b.text === "string" ? b.text : "";
  }
  if (!name.trim()) return json(req, { error: "name is required" }, 400);
  enqueue({ kind: "context", name: name.trim().slice(0, 120), text: text.slice(0, 20000) });
  return json(req, { queued: true }, 202);
}
export const OPTIONS = preflight;
