import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { siteUrl, languageAlternates } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const home = locales.map<MetadataRoute.Sitemap[number]>((locale) => ({
    url: `${siteUrl}/${locale}`,
    lastModified,
    changeFrequency: "weekly",
    priority: locale === "th" ? 1 : 0.9,
    alternates: { languages: languageAlternates() },
  }));

  const privacy = locales.map<MetadataRoute.Sitemap[number]>((locale) => ({
    url: `${siteUrl}/${locale}/privacy`,
    lastModified,
    changeFrequency: "yearly",
    priority: 0.3,
    alternates: { languages: languageAlternates("/privacy") },
  }));

  return [...home, ...privacy];
}
