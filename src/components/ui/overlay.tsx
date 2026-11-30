"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Accessible modal built on the native <dialog> element (focus trap and Esc for free). */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  className,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        // Phones: a bottom sheet. Larger screens: a centred dialog.
        "m-auto w-[min(100%-2rem,32rem)] rounded-xl border border-border bg-surface p-0 text-ink shadow-lg backdrop:bg-brand/55 open:animate-slide-up",
        "max-sm:mb-0 max-sm:w-full max-sm:max-w-full max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0 max-sm:pb-[env(safe-area-inset-bottom)] max-sm:open:animate-sheet-up",
        className,
      )}
    >
      <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-border-strong sm:hidden" aria-hidden />
      <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
        <div>
          <h2 className="text-base font-bold">{title}</h2>
          {description ? <p className="mt-0.5 text-sm text-muted">{description}</p> : null}
        </div>
        <button type="button" onClick={onClose} className="-m-1.5 inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink" aria-label="Close">
          <X className="size-4" />
        </button>
      </div>
      <div className="max-h-[70dvh] overflow-y-auto px-5 py-4">{children}</div>
      {footer ? <div className="flex justify-end gap-2 border-t border-border px-5 py-3">{footer}</div> : null}
    </dialog>
  );
}

/**
 * Slide-in panel for mobile navigation, built on the HTML popover attribute.
 * Open it with a plain `<button popoverTarget={id}>`: the browser opens it before
 * any JavaScript has loaded, closes it on Esc or a tap outside, and draws it in the
 * top layer, so a sticky or blurred parent (which would trap a position:fixed
 * panel inside itself) can never clip it. Styles live in globals.css (.sheet).
 */
export function Sheet({
  id,
  side = "left",
  children,
  label,
}: {
  id: string;
  side?: "left" | "right" | "bottom";
  children: React.ReactNode;
  label: string;
}) {
  usePopoverFallback(id);
  return (
    <div id={id} popover="auto" role="dialog" aria-label={label} data-side={side} className="sheet">
      {side === "bottom" ? <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-border-strong" aria-hidden /> : null}
      {children}
    </div>
  );
}

/** Close button for a Sheet; works before hydration too. */
export function SheetClose({ sheetId, label = "Close" }: { sheetId: string; label?: string }) {
  return (
    <button
      type="button"
      popoverTarget={sheetId}
      popoverTargetAction="hide"
      className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"
      aria-label={label}
    >
      <X className="size-5" />
    </button>
  );
}

/** onClick for links inside a Sheet: client-side navigation keeps the page, so close the sheet. */
export function closeSheet(e: React.SyntheticEvent<HTMLElement>) {
  const sheet = e.currentTarget.closest<HTMLElement>("[popover]");
  if (!sheet) return;
  if (!supportsPopover()) return sheet.removeAttribute("data-open");
  try {
    sheet.hidePopover();
  } catch {
    // Already closed.
  }
}

function supportsPopover() {
  return typeof HTMLElement !== "undefined" && "popover" in HTMLElement.prototype;
}

/**
 * Browsers without the popover attribute (iOS 16 and older, some old Android
 * browsers) ignore popoverTarget, so after hydration this toggles data-open
 * instead, with the same tap-outside and Esc closing. globals.css styles both.
 */
function usePopoverFallback(id: string) {
  useEffect(() => {
    if (supportsPopover()) return;
    const sheet = document.getElementById(id);
    if (!sheet) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const invoker = target?.closest(`[popovertarget="${id}"]`);
      if (invoker) {
        const action = invoker.getAttribute("popovertargetaction");
        const open = action === "hide" ? false : action === "show" ? true : !sheet.hasAttribute("data-open");
        sheet.toggleAttribute("data-open", open);
      } else if (sheet.hasAttribute("data-open") && target && !sheet.contains(target)) {
        sheet.removeAttribute("data-open");
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && sheet.removeAttribute("data-open");
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [id]);
}

/** Lightweight dropdown menu: click to open, closes on outside click or Esc. */
export function Menu({
  trigger,
  children,
  align = "end",
  className,
}: {
  trigger: (props: { open: boolean; toggle: () => void }) => React.ReactNode;
  children: (close: () => void) => React.ReactNode;
  align?: "start" | "end";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open ? (
        <div
          role="menu"
          className={cn(
            // Solid, not glass: these open from inside the glass top bar, and a blur nested in
            // a blurred parent cannot see the page behind it, so page text showed through.
            "absolute z-40 mt-2 min-w-52 animate-slide-up rounded-lg border border-border bg-surface p-1.5 shadow-lg",
            align === "end" ? "right-0" : "left-0",
            className,
          )}
        >
          {children(() => setOpen(false))}
        </div>
      ) : null}
    </div>
  );
}

export function MenuItem({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      role="menuitem"
      type="button"
      className={cn(
        "flex w-full cursor-pointer items-center gap-2.5 rounded-sm px-2.5 py-2.5 text-left text-sm font-medium text-ink-2 hover:bg-surface-2 hover:text-ink [&_svg]:size-4 [&_svg]:text-muted",
        className,
      )}
      {...props}
    />
  );
}

export function Tabs({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: { value: string; label: React.ReactNode }[];
  value: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <div role="tablist" className={cn("inline-flex max-w-full overflow-x-auto rounded-md bg-surface-2 p-1 scrollbar-none", className)}>
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          type="button"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            "cursor-pointer rounded-sm px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap text-muted transition-colors",
            value === t.value ? "bg-surface text-ink shadow-sm" : "hover:text-ink",
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-50",
        checked ? "bg-primary" : "bg-border-strong",
      )}
    >
      <span className={cn("inline-block size-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-[18px]" : "translate-x-0.5")} />
    </button>
  );
}
