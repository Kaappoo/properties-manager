'use client';

import { useState } from 'react';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';

/**
 * On phones the search filters start collapsed behind one button, so results
 * are visible right away. From `sm` up they are always shown.
 */
export default function FiltersPanel({
  activeCount,
  defaultOpen = false,
  children,
}: {
  activeCount: number;
  /** e.g. when a search found nothing, the visitor needs the filters next */
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-[var(--radius)] border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="listing-filters"
        className="sm:hidden flex w-full items-center justify-between gap-3 px-4 h-12 font-semibold"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-primary" />
          Filtrar busca
          {activeCount > 0 && (
            <span className="rounded-full bg-primary text-primary-foreground text-xs font-semibold px-2 py-0.5 tabular-nums">{activeCount}</span>
          )}
        </span>
        <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <div id="listing-filters" className={`${open ? 'block border-t border-border sm:border-t-0' : 'hidden'} sm:block p-3`}>
        {children}
      </div>
    </div>
  );
}
