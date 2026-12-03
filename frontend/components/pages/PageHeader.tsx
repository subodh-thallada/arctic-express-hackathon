"use client";
// The one title of a side-panel page (169, 174): on the left with its count, and the page's few views as one
// control at the right edge of the content. The look is the shell's (components/shell/shell.module.css).
import s from "@/components/shell/shell.module.css";

export function PageHeader<T extends string>({ title, count, tabs, tab, onTab }: { title: string; count?: string; tabs?: readonly T[]; tab?: T; onTab?: (t: T) => void }) {
  return (
    <header className={s.pageHead}>
      <h1>{title}{count && <span className={s.count}>{count}</span>}</h1>
      {tabs && (
        <nav role="tablist" aria-label={`${title} views`} className={s.tabs}>
          {tabs.map((t) => <button key={t} type="button" role="tab" aria-selected={t === tab} onClick={() => onTab?.(t)}>{t}</button>)}
        </nav>
      )}
    </header>
  );
}
