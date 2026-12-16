"use client";

import { useMemo, useState } from "react";
import { Reveal } from "../../ui/Reveal";
import { PlanCard } from "./PlanCard";
import { PlansModal } from "./PlansModal";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { groupPlans, type Plan } from "@/lib/plans";

interface SubscriptionPlansProps {
  dict: Dictionary["pricing"];
  locale: Locale;
  plans: Plan[];
}

const GRID = "mx-auto mt-12 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-4";

export function SubscriptionPlans({ dict, locale, plans }: SubscriptionPlansProps) {
  const [modalOpen, setModalOpen] = useState(false);
  // One flag for every card, so expanding any plan reveals all of them.
  const [expanded, setExpanded] = useState(false);
  const toggleExpanded = () => setExpanded((v) => !v);

  const { featured, all } = useMemo(
    () => groupPlans(plans, locale),
    [plans, locale],
  );

  if (featured.length === 0) {
    return (
      <div className="mt-12 flex flex-col items-center gap-4 text-center">
        <p className="text-sm text-muted">{dict.loadError}</p>
      </div>
    );
  }

  return (
    <>
      <Reveal stagger className={GRID}>
        {featured.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            dict={dict}
            expanded={expanded}
            onToggle={toggleExpanded}
          />
        ))}
      </Reveal>

      {all.length > featured.length && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="rounded-full border border-border bg-surface-2 px-6 py-2.5 text-base font-medium transition-colors hover:border-accent/50 hover:bg-surface"
          >
            {dict.viewAllPlans}
          </button>
        </div>
      )}

      <PlansModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        plans={all}
        dict={dict}
        expanded={expanded}
        onToggleExpanded={toggleExpanded}
      />
    </>
  );
}
