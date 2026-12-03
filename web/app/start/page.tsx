"use client";
import { CompanySetup } from "@/components/company/CompanySetup";
import { DropZone, Learned } from "@/components/drop/Drop";

export default function Page() {
  return (
    <>
      <CompanySetup firstRun={false} />
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "0 16px 48px", display: "grid", gap: 16 }}>
        <DropZone />
        <Learned />
      </div>
    </>
  );
}
