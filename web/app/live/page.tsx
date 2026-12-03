import { redirect } from "next/navigation";

// One screen now: the dashboard is the home.
export default function Page() {
  redirect("/");
}
