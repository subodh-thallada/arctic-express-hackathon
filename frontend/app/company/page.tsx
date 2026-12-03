import { redirect } from "next/navigation";

// Everything lives on one canvas now.
export default function Page() {
  redirect("/canvas");
}
