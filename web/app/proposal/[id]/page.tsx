import { redirect } from "next/navigation";

// A pack opens as a panel over the dashboard.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(id === "latest" ? "/" : `/?p=${encodeURIComponent(id)}`);
}
