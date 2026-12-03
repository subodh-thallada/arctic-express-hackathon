import { redirect } from "next/navigation";

// The first page is the website box at /.
export default function Page() {
  redirect("/");
}
