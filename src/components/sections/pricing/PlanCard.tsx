import { Check, ChevronDown, X } from "lucide-react";
import { Button } from "../../ui/Button";
import type { Dictionary } from "@/i18n";
import { formatTHB } from "@/contexts/PricingPackage";
import type { PlanView } from "@/lib/plans";
import { planLinkProps } from "@/utils/trial";

const RECOMMENDED_CARD =
  "border-2 border-accent/50 bg-surface shadow-[0_8px_30px_-8px] shadow-accent-solid/40";
const PLAIN_CARD = "border border-border bg-surface/50";

interface PlanCardProps {
  plan: PlanView;
  dict: Dictionary["pricing"];
  /** Controlled by the parent so every card expands together. */
  expanded: boolean;
  onToggle: () => void;
}

export function PlanCard({ plan, dict, expanded, onToggle }: PlanCardProps) {
  const isFree = plan.price === 0;
  const rows = expanded ? plan.features : plan.highlights;

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl p-6 ${
        plan.recommended ? RECOMMENDED_CARD : PLAIN_CARD
      }`}
    >
      {plan.recommended && (
        <span className="absolute right-0 top-0 rounded-bl-lg bg-accent-solid/90 px-4 py-1.5 text-xs font-medium uppercase tracking-wide text-accent-foreground">
          {dict.mostPopular}
        </span>
      )}

      <h3 className="text-xl font-bold tracking-tight">{plan.name}</h3>

      <div className="mt-5 flex items-end gap-1">
        <span className="text-4xl font-bold tracking-tight">
          {isFree ? dict.free : formatTHB(plan.price)}
        </span>
        <span className="mb-1 text-sm text-muted">
          {isFree
            ? `/ ${plan.durationDays} ${dict.trialDays}`
            : dict.perUnit}
        </span>
      </div>

      <ul className="mt-6 flex flex-1 flex-col gap-3">
        {rows.map((f) => (
          <li
            key={f.id}
            className={`flex items-start gap-3 text-sm ${
              f.included ? "" : "text-muted/60"
            }`}
          >
            <span
              className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                !f.included
                  ? "bg-surface-2 text-muted/60"
                  : plan.recommended
                    ? "bg-accent-solid text-accent-foreground"
                    : "bg-surface-2 text-accent"
              }`}
            >
              {f.included ? (
                <Check size={12} strokeWidth={3} />
              ) : (
                <X size={12} strokeWidth={3} />
              )}
            </span>
            {f.label}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="mt-5 inline-flex items-center gap-1 self-start text-sm font-medium text-accent transition-opacity hover:opacity-80"
      >
        {expanded ? dict.showLess : dict.showMore}
        <ChevronDown
          size={16}
          className={`transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
        />
      </button>

      <Button
        {...planLinkProps(plan.name)}
        variant={plan.recommended ? "gradient" : "secondary"}
        className="mt-6 w-full py-3"
      >
        {dict.trialCta}
      </Button>
    </div>
  );
}
