import type { Locale } from "@/i18n/config";

/** Plan as returned by `GET /v1/plans` (inside the `data` envelope). */
export interface Plan {
  id: number;
  name: string;
  description: string;
  price: number;
  duration_days: number;
  features: Record<string, unknown>;
  max_products: number | null;
  max_live_sessions: number | null;
  is_active: boolean;
  is_default: boolean;
  created_at: string;
}

/** Plans shown as cards; every other plan lives in the "all plans" modal. */
export const FEATURED_PLAN_NAMES = ["Free Trial", "Basic", "Standard", "Professional"];
/** The plan we recommend — highlighted on its card. */
export const RECOMMENDED_PLAN_NAME = "Standard";
const MAX_FEATURED = 4;
/** Rows visible before a card is expanded. */
const COLLAPSED_ROWS = 4;
/** Importance of each row, best first. */
const ROW_PRIORITY = [
  "slip",
  "multi_platform",
  "tts",
  "order_restore",
  "products",
  "live_streaming",
  "storage",
  "dashboard_insights",
];

export interface PlanFeatureView {
  id: string;
  label: string;
  included: boolean;
}

/** A plan resolved for one locale, ready to render. */
export interface PlanView {
  id: number;
  name: string;
  price: number;
  durationDays: number;
  recommended: boolean;
  /** Every row, in display order. */
  features: PlanFeatureView[];
  /** The first rows, shown before the card is expanded. */
  highlights: PlanFeatureView[];
}

type Localized = Record<Locale, string>;

const t = (th: string, en: string): Localized => ({ th, en });
const fmt = (n: number) => n.toLocaleString();

/** Reads a numeric quota out of the plan's free-form `features` object. */
function quota(plan: Plan, key: string): number {
  const value = plan.features[key];
  return typeof value === "number" ? value : 0;
}

function hasFlag(plan: Plan, flag: string): boolean {
  const flags = plan.features.flags;
  return Array.isArray(flags) && flags.includes(flag);
}

/** One entry per row — every card renders the same rows so they compare. */
const featureRows: {
  id: string;
  resolve: (plan: Plan) => { included: boolean; label: Localized };
}[] = [
  {
    id: "products",
    resolve: (p) => ({
      included: true,
      label:
        p.max_products === null
          ? t("สินค้าไม่จำกัด", "Unlimited products")
          : t(
              `สินค้าสูงสุด ${fmt(p.max_products)} รายการ`,
              `Up to ${fmt(p.max_products)} products`,
            ),
    }),
  },
  {
    id: "live_streaming",
    resolve: (p) => ({
      included: hasFlag(p, "live_streaming"),
      label: t("ดักคอมเมนต์ไลฟ์", "Live comment capture"),
    }),
  },
  {
    id: "multi_platform",
    resolve: (p) => ({
      included: hasFlag(p, "multi_platform"),
      label: t("ไลฟ์หลายแพลตฟอร์ม", "Multi-platform live"),
    }),
  },
  {
    id: "slip",
    resolve: (p) => {
      const n = quota(p, "slip_verify_quota");
      return {
        included: hasFlag(p, "slip_auto_verify") && n > 0,
        label:
          n > 0
            ? t(
                `ยืนยันสลิปอัตโนมัติ ${fmt(n)} สลิป/เดือน`,
                `Auto slip verification ${fmt(n)} slips/mo`,
              )
            : t("ยืนยันสลิปอัตโนมัติ", "Auto slip verification"),
      };
    },
  },
  {
    id: "tts",
    resolve: (p) => {
      const n = quota(p, "tts_char_quota");
      return {
        included: hasFlag(p, "tts") && n > 0,
        label:
          n > 0
            ? t(
                `อ่านคอมเมนต์ด้วยเสียง ${fmt(n)} ตัวอักษร/เดือน`,
                `Text-to-speech ${fmt(n)} chars/mo`,
              )
            : t("อ่านคอมเมนต์ด้วยเสียง", "Text-to-speech"),
      };
    },
  },
  {
    id: "order_restore",
    resolve: (p) => ({
      included: hasFlag(p, "order_restore"),
      label: t("กู้คืนออเดอร์", "Order restore"),
    }),
  },
  {
    id: "dashboard_insights",
    resolve: (p) => ({
      included: hasFlag(p, "dashboard_insights"),
      label: t("แดชบอร์ด & Insight ธุรกิจ", "Dashboard & business insights"),
    }),
  },
  {
    id: "storage",
    resolve: (p) => ({
      included: true,
      label: t(
        `พื้นที่เก็บข้อมูล ${fmt(quota(p, "storage_gb"))} GB`,
        `${fmt(quota(p, "storage_gb"))} GB storage`,
      ),
    }),
  },
];

/**
 * Row order shared by every card so plans line up for comparison: the rows the
 * reference (free) plan includes come first, then the rest — each group sorted
 * by importance.
 */
function rowOrderFor(reference: Plan): string[] {
  const byPriority = [...ROW_PRIORITY];
  const included = (id: string) =>
    featureRows.find((r) => r.id === id)?.resolve(reference).included ?? false;

  return [
    ...byPriority.filter((id) => included(id)),
    ...byPriority.filter((id) => !included(id)),
  ];
}

export function toPlanView(
  plan: Plan,
  locale: Locale,
  rowOrder: string[],
): PlanView {
  const features = rowOrder.flatMap((id) => {
    const row = featureRows.find((r) => r.id === id);
    if (!row) return [];
    const { included, label } = row.resolve(plan);
    return [{ id, included, label: label[locale] }];
  });

  return {
    id: plan.id,
    name: plan.name,
    price: plan.price,
    durationDays: plan.duration_days,
    recommended: plan.name === RECOMMENDED_PLAN_NAME,
    features,
    highlights: features.slice(0, COLLAPSED_ROWS),
  };
}

export interface PlanGroups {
  /** Cards shown on the page. */
  featured: PlanView[];
  /** Every active plan, cheapest first — shown in the modal. */
  all: PlanView[];
}

/**
 * Picks the featured plans by name. If the backend renames them so fewer than
 * three match, falls back to the cheapest plans so the section never looks empty.
 */
export function groupPlans(plans: Plan[], locale: Locale): PlanGroups {
  const active = plans
    .filter((p) => p.is_active)
    .sort((a, b) => a.price - b.price);
  const reference = active.find((p) => p.is_default) ?? active[0];
  const rowOrder = reference ? rowOrderFor(reference) : [];
  const all = active.map((p) => toPlanView(p, locale, rowOrder));

  const byName = FEATURED_PLAN_NAMES.map((name) =>
    all.find((p) => p.name === name),
  ).filter((p): p is PlanView => Boolean(p));

  return {
    all,
    featured: byName.length >= 3 ? byName : all.slice(0, MAX_FEATURED),
  };
}
