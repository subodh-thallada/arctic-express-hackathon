import { redirect } from "next/navigation";

// Plan and mode is a drawer over the dashboard; keep old links (and the CREEM return URL) working.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams;
  redirect(q.checkout ? `/?plan=1&checkout=${encodeURIComponent(q.checkout)}` : "/?plan=1");
}
