/* ---------------------------------------------------------------------------
   Shared shapes for long-form legal documents (privacy policy, terms, …).

   Kept out of `i18n/index.ts` because that module is `server-only`; these types
   are also used by client components such as the table-of-contents sidebar.
--------------------------------------------------------------------------- */

/** One renderable block inside a legal section. */
export type LegalBlock =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  /** Highlighted callout — used for caveats the reader must not skim past. */
  | { type: "note"; text: string };

export interface LegalSection {
  /**
   * Anchor id. MUST be identical across locales so a deep link such as
   * `/th/privacy#rights` still resolves after switching to `/en/privacy`.
   */
  id: string;
  title: string;
  blocks: LegalBlock[];
}

export interface PrivacyDict {
  meta: { title: string; description: string };
  eyebrow: string;
  title: string;
  /** e.g. "ปรับปรุงล่าสุด" / "Last updated" */
  updatedLabel: string;
  updatedAt: string;
  /** e.g. "มีผลบังคับใช้" / "Effective" */
  effectiveLabel: string;
  effectiveAt: string;
  intro: string;
  tocTitle: string;
  backToTop: string;
  sections: LegalSection[];
}
