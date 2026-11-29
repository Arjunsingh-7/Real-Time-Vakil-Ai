"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type AssistantsTab = "assistants" | "prompts";

const TABS: { value: AssistantsTab; label: string; href: string }[] = [
  { value: "assistants", label: "Assistants", href: "/app/assistants" },
  { value: "prompts", label: "Prompts", href: "/app/assistants?tab=prompts" },
];

/**
 * Assistants / Prompts tabs that switch instantly in the browser. Both panels
 * are rendered on the server once, so a tap never waits for the network (on a
 * slow connection a server round trip made the tabs look dead). Until the page's
 * script has loaded the tabs are ordinary links, so they still work.
 */
export function AssistantsTabs({
  initialTab,
  counts,
  assistantsPanel,
  promptsPanel,
}: {
  initialTab: AssistantsTab;
  counts: Record<AssistantsTab, number>;
  assistantsPanel: React.ReactNode;
  promptsPanel: React.ReactNode;
}) {
  const [tab, setTab] = useState<AssistantsTab>(initialTab);
  const id = useId();
  const refs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const select = (value: AssistantsTab, focus = false) => {
    setTab(value);
    // Keep the address in step so refresh, share and back behave as expected.
    window.history.replaceState(null, "", TABS.find((t) => t.value === value)!.href);
    if (focus) refs.current[value]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = TABS.findIndex((t) => t.value === tab);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    select(TABS[(next + TABS.length) % TABS.length].value, true);
  };

  return (
    <>
      <div role="tablist" aria-label="Assistants and prompts" onKeyDown={onKeyDown} className="mb-6 inline-flex max-w-full rounded-lg bg-surface-2 p-1">
        {TABS.map((t) => {
          const active = tab === t.value;
          return (
            <Link
              key={t.value}
              ref={(el) => {
                refs.current[t.value] = el;
              }}
              id={`${id}-${t.value}-tab`}
              role="tab"
              aria-selected={active}
              aria-controls={`${id}-${t.value}`}
              tabIndex={active ? 0 : -1}
              href={t.href}
              scroll={false}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                select(t.value);
              }}
              className={cn(
                "pressable inline-flex min-h-10 items-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors",
                active ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink",
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-1.5 text-xs tabular-nums", active ? "bg-primary-soft text-primary" : "bg-surface text-muted")}>
                {counts[t.value]}
              </span>
            </Link>
          );
        })}
      </div>
      <div role="tabpanel" id={`${id}-assistants`} aria-labelledby={`${id}-assistants-tab`} hidden={tab !== "assistants"}>
        {assistantsPanel}
      </div>
      <div role="tabpanel" id={`${id}-prompts`} aria-labelledby={`${id}-prompts-tab`} hidden={tab !== "prompts"}>
        {promptsPanel}
      </div>
    </>
  );
}
