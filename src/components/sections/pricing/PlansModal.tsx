"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { PlanCard } from "./PlanCard";
import type { Dictionary } from "@/i18n";
import type { PlanView } from "@/lib/plans";

interface PlansModalProps {
  open: boolean;
  onClose: () => void;
  plans: PlanView[];
  dict: Dictionary["pricing"];
  expanded: boolean;
  onToggleExpanded: () => void;
}

/** Native <dialog>: focus trap, Esc-to-close and the backdrop come for free. */
export function PlansModal({
  open,
  onClose,
  plans,
  dict,
  expanded,
  onToggleExpanded,
}: PlansModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();

    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={dict.allPlansTitle}
      onClose={onClose}
      // A click on the backdrop lands on the <dialog> element itself.
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(72rem,calc(100%-2rem))] rounded-3xl border border-border bg-background p-0 text-foreground backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      {/* data-lenis-prevent: let this panel scroll natively instead of Lenis hijacking the wheel. */}
      <div data-lenis-prevent className="max-h-[85vh] overflow-y-auto p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">
            {dict.allPlansTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.close}
            className="grid h-9 w-9 place-items-center rounded-full border border-border bg-surface-2 text-muted transition-colors hover:text-foreground"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              dict={dict}
              expanded={expanded}
              onToggle={onToggleExpanded}
            />
          ))}
        </div>
      </div>
    </dialog>
  );
}
