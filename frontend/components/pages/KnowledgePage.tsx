"use client";
// KNOWLEDGE, a side-panel page: the Many Minions knowledge map, ported (components/knowledge), on Keenable's
// sample. It gains the run's video and a learning once the run is posted.
import type { CanvasData } from "@/components/canvas/useCanvasData";
import { KnowledgeMap } from "@/components/knowledge/KnowledgeMap.client";

const POSTED = ["accepted", "published", "taken_down"];

export function KnowledgePage({ data }: { data: CanvasData | null }) {
  return <KnowledgeMap posted={(data?.proposals ?? []).some((p) => POSTED.includes(p.status))} />;
}
