import { useRef } from "react";
import type { KeyboardEvent } from "react";
import { cn } from "../../lib/utils";

export interface TabItem {
  id: string;
  label: string;
  badge?: string;
}

interface TabsProps {
  tabs: TabItem[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
  className?: string;
}

/** Segmented tabs with roving tabindex and arrow-key navigation. */
export function Tabs({ tabs, value, onChange, label = "Views", className }: TabsProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = tabs.length - 1;
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn("inline-flex rounded-lg border border-border bg-surface-2 p-1", className)}
    >
      {tabs.map((tab, index) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-[0.8125rem] font-medium",
              "transition-[background-color,color,box-shadow] duration-150 ease-out",
              selected
                ? "bg-surface text-foreground shadow-[0_1px_0_rgba(255,255,255,0.04)_inset]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
            {tab.badge && (
              <span className="rounded-full bg-muted px-1.5 font-mono text-[0.6875rem] text-muted-foreground">
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
