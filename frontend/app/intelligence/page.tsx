import { redirect } from "next/navigation";

// The tab is called Knowledge graph now; keep old links working.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams;
  redirect(q.t ? `/graph?t=${encodeURIComponent(q.t)}` : "/graph");
}
