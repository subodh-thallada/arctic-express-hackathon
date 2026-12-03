"use client";
import { useEffect, useState } from "react";
import { CompanySetup } from "@/components/company/CompanySetup";
import { DropZone, Learned } from "@/components/drop/Drop";
import { StartComposer } from "@/components/start/StartComposer";
import { api, type Company } from "@/lib/api";

export default function Page() {
  const [company, setCompany] = useState<Company | null>(null);
  useEffect(() => {
    api.getCompany().then(setCompany).catch(() => setCompany(null));
  }, []);
  return (
    <>
      <StartComposer company={company} onStarted={() => window.location.assign("/agents")} />
      {company && (
        <>
          <CompanySetup firstRun={false} />
          <div style={{ maxWidth: 640, margin: "0 auto", padding: "0 16px 48px", display: "grid", gap: 16 }}>
            <DropZone />
            <Learned />
          </div>
        </>
      )}
    </>
  );
}
