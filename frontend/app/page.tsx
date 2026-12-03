"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { api } from "@/lib/api";

// The app opens on Start until a company is set up, and on Agents after that.
export default function Page() {
  const router = useRouter();
  useEffect(() => {
    api.getCompany().then((c) => router.replace(c ? "/agents" : "/start")).catch(() => router.replace("/start"));
  }, [router]);
  return <div className="state"><span className="spinner" /></div>;
}
