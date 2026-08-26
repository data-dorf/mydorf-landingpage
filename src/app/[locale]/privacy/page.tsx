import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales, ogLocales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { siteUrl, siteName, languageAlternates } from "@/lib/site";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LegalToc } from "@/components/legal/LegalToc";
import { LegalSections } from "@/components/legal/LegalSections";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { privacy } = await getDictionary(locale);

  return {
    metadataBase: new URL(siteUrl),
    title: privacy.meta.title,
    description: privacy.meta.description,
    alternates: {
      canonical: `${siteUrl}/${locale}/privacy`,
      languages: languageAlternates("/privacy"),
    },
    openGraph: {
      type: "article",
      siteName,
      locale: ogLocales[locale],
      url: `${siteUrl}/${locale}/privacy`,
      title: privacy.meta.title,
      description: privacy.meta.description,
    },
    // A policy page has no business ranking above the product pages, but it
    // must stay indexable so it can be cited as the published notice.
    robots: { index: true, follow: true },
  };
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale as Locale);
  const { privacy } = dict;

  return (
    <>
      {/* The section links in the navbar live on the home page, so they need a
          locale-absolute base to work from here. */}
      <Navbar dict={dict} locale={locale} basePath={`/${locale}`} />

      <main id="top" className="flex-1 pt-32 pb-24 sm:pt-40">
        <div className="container-x">
          <header className="max-w-3xl">
            <p className="text-xs font-semibold tracking-widest text-accent uppercase">
              {privacy.eyebrow}
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-balance th:tracking-normal sm:text-5xl">
              {privacy.title}
            </h1>

            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted">
              <div className="flex gap-2">
                <dt>{privacy.effectiveLabel}:</dt>
                <dd className="font-medium text-foreground">
                  {privacy.effectiveAt}
                </dd>
              </div>
              <div className="flex gap-2">
                <dt>{privacy.updatedLabel}:</dt>
                <dd className="font-medium text-foreground">
                  {privacy.updatedAt}
                </dd>
              </div>
            </dl>

            <p className="mt-8 text-base/8 text-muted">{privacy.intro}</p>
          </header>

          <div className="mt-16 grid gap-12 lg:grid-cols-[16rem_1fr] lg:gap-16">
            <LegalToc title={privacy.tocTitle} sections={privacy.sections} />

            <div className="min-w-0">
              <LegalSections sections={privacy.sections} />

              <a
                href="#top"
                className="mt-16 inline-flex text-sm font-medium text-accent hover:underline"
              >
                ↑ {privacy.backToTop}
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer dict={dict.footer} locale={locale} />
    </>
  );
}
