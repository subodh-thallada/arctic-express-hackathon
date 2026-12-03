import { redirect } from "next/navigation";

// The tab is called Agents now.
export default function Page() {
  redirect("/agents");
}
