import "server-only";
import type { Plan } from "./plans";

const PLANS_URL = `${process.env.NEXT_PRIVATE_URL_API ?? ""}${
  process.env.NEXT_PRIVATE_PATH_API ?? ""
}/v1/plans`;

/**
 * Fetches the plans on the server (cached, revalidated every 5 minutes).
 * Returns an empty list on failure so the page still renders.
 */
export async function fetchPlans(): Promise<Plan[]> {
  try {
    const res = await fetch(PLANS_URL, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const json: { data?: Plan[] } = await res.json();
    return json.data ?? [];
  } catch {
    return [];
  }
}
