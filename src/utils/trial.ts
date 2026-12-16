export const TRIAL_URL = "https://app.mydorf.com/register";

/** "Free Trial" -> "free-trial", for use as a URL fragment. */
export const planSlug = (name: string) =>
  name.trim().toLowerCase().replace(/\s+/g, "-");

export const SUBSCRIPTION_URL = "https://app.mydorf.com/profile?section=subscription";

/** Deep link into the app's subscription page with the plan preselected. */
export const planLinkProps = (planName: string) =>
  ({
    href: `${SUBSCRIPTION_URL}&p=${planSlug(planName)}`,
    target: "_blank",
    rel: "noopener noreferrer",
  }) as const;

export const trialLinkProps = {
  href: TRIAL_URL,
  target: "_blank",
  rel: "noopener noreferrer",
} as const;
