import { redirect } from "next/navigation";

// Company lives on Start now.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams;
  redirect(q.step ? `/start?step=${encodeURIComponent(q.step)}` : "/start");
}
