"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Overlay } from "@/components/Overlay";
import { Dashboard } from "@/components/live/Dashboard";
import { PlanView } from "@/components/plan/PlanView";
import { ProposalView } from "@/components/proposal/ProposalView";
import { StartScreen } from "@/components/start/StartScreen";
import { api } from "@/lib/api";

// One screen: the dashboard. A pack (?p=<id>) opens as a panel over it, plan and mode (?plan=1)
// as a drawer. Start shows only on the first run, before a company is saved.
function Home() {
  const router = useRouter();
  const q = useSearchParams();
  const [state, setState] = useState<"loading" | "start" | "dash">("loading");
  const [ws, setWs] = useState(0);

  const check = useCallback(() => {
    api.getCompany().then((c) => setState(c ? "dash" : "start")).catch(() => setState("start"));
  }, []);
  useEffect(() => {
    check();
    const onWs = () => { setWs((n) => n + 1); check(); };
    window.addEventListener("workspace-changed", onWs);
    return () => window.removeEventListener("workspace-changed", onWs);
  }, [check]);

  const close = useCallback(() => router.push("/", { scroll: false }), [router]);
  const pack = q.get("p");
  const plan = q.get("plan");

  if (state === "loading") return <div className="page"><div className="state"><span className="spinner" /></div></div>;
  if (state === "start") return <StartScreen onDone={() => setState("dash")} />;
  return (
    <>
      <Dashboard key={ws} />
      {pack && (
        <Overlay kind="panel" label="Pack" onClose={close}>
          <ProposalView id={pack} onClose={close} />
        </Overlay>
      )}
      {plan && !pack && (
        <Overlay kind="drawer" label="Plan and mode" onClose={close}>
          <PlanView />
        </Overlay>
      )}
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Home />
    </Suspense>
  );
}
