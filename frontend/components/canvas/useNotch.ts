"use client";
import { useEffect, useRef } from "react";
import { api } from "@/lib/api";
import { applyCommand, notchState, type NotchCommand } from "@/lib/notch";
import type { CanvasData } from "./useCanvasData";

// The open canvas tells the notch what it shows, once a second, and carries out what the notch asked for
// exactly as its own controls would (README "Notch"). Without the Next server's routes it does nothing.
export function useNotch(data: CanvasData | null, on: { start: (url: string) => void; changed: () => void; restart: () => void }) {
  const latest = useRef({ data, on });
  latest.current = { data, on };
  // Which canvas this is, and since when it shows its company: the notch follows the newest start.
  const me = useRef({ id: Math.random().toString(36).slice(2), url: "", since: 0 });
  const url = data?.company.url ?? "";
  if (url !== me.current.url) me.current = { ...me.current, url, since: url ? Date.now() : 0 };
  useEffect(() => {
    let busy = false;
    const tick = async () => {
      if (busy) return;
      busy = true;
      try {
        const d = latest.current.data;
        const real = d && d.company.url ? d : null;
        const r = await fetch("/api/notch/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ state: notchState(real, 0), canvas: { id: me.current.id, since: me.current.since } }) });
        if (!r.ok) return;
        const { commands } = (await r.json()) as { commands: NotchCommand[] };
        for (const c of commands) {
          const a = applyCommand(c, real?.proposals ?? []);
          if (!a) continue;
          if (a.do === "start") latest.current.on.start(a.url);
          else if (a.do === "continue") await api.continueReplay();
          else if (a.do === "accept") await api.accept(a.id);
          else if (a.do === "reject") await api.reject(a.id, a.reason);
          else if (a.do === "decide") await api.decideEvent(a.make, a.eventId);
          else if (a.do === "simulate") a.what === "restart" ? latest.current.on.restart() : await api.simulate(a.what);
          else if (a.do === "mode") { if (d?.mode) await api.setMode({ ...d.mode, mode: a.mode }); }
          else if (a.do === "channels") await api.pickChannels(a.picked);
          else if (a.do === "takedown") await api.takeDown(a.id);
          else await api.addDrop({ kind: "document", name: a.name, detail: a.detail });
          latest.current.on.changed();
        }
      } catch {
        // no notch routes (a static host): the canvas works the same without them
      } finally {
        busy = false;
      }
    };
    const id = setInterval(() => void tick(), 1000);
    return () => clearInterval(id);
  }, []);
}
