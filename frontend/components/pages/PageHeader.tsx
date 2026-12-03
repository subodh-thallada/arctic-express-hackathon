"use client";
// The one title of a side-panel page (169, 174): on the left, with a few small tabs on the same line at the
// right. Structure only; the look comes from the page's light theme.
export function PageHeader<T extends string>({ title, count, tabs, tab, onTab }: { title: string; count?: string; tabs: readonly T[]; tab: T; onTab: (t: T) => void }) {
  return (
    <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 48, padding: "0 4px" }}>
      <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>
        {title}
        {count && <span style={{ marginLeft: 8, fontWeight: 400, opacity: 0.45 }}>{count}</span>}
      </h1>
      <nav role="tablist" aria-label={`${title} views`} style={{ display: "flex", gap: 2 }}>
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={t === tab}
            onClick={() => onTab(t)}
            style={{ height: 28, padding: "0 12px", border: 0, borderRadius: 8, font: "inherit", fontSize: 13, cursor: "pointer", color: "inherit", background: t === tab ? "color-mix(in srgb, currentColor 8%, transparent)" : "transparent", opacity: t === tab ? 1 : 0.55 }}
          >
            {t}
          </button>
        ))}
      </nav>
    </header>
  );
}
