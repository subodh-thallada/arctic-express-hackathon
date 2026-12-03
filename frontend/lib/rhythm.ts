// The posting rhythm ("1 video a day"): how many slots are left in the current day or week, counted
// from what was actually posted. Kairos fills a slot with the best trend, or an evergreen piece.
type Rhythm = { count: number; per: "day" | "week" };

function startOf(per: Rhythm["per"], d: Date) {
  const s = new Date(d);
  s.setHours(0, 0, 0, 0);
  if (per === "week") s.setDate(s.getDate() - ((s.getDay() + 6) % 7)); // weeks start on Monday
  return s;
}

export function nextSlot(r: Rhythm, posted: string[], now = new Date()): { when: string; left: number } {
  const from = startOf(r.per, now).getTime();
  const used = posted.filter((p) => Date.parse(p) >= from && Date.parse(p) <= now.getTime()).length;
  const left = Math.max(0, r.count - used);
  if (left > 0) return { when: r.per === "day" ? "today" : "this week", left };
  return { when: r.per === "day" ? "tomorrow" : "next week", left: 0 };
}

export function rhythmLabel(r: Rhythm) {
  return `${r.count} video${r.count === 1 ? "" : "s"} a ${r.per}`;
}
