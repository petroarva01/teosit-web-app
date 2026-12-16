import type { MetadataRoute } from "next"

import { posts } from "@/data/blog"
import { caseStudies } from "@/data/case-studies"
import { serviceHref, serviceLocales, serviceSlugs } from "@/data/service-slugs"
import { routing, type Locale } from "@/i18n/routing"
import { absoluteUrl, languageAlternates, type Href } from "@/lib/seo"

type Entry = {
  href: Href
  priority: number
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]
  lastModified?: string
  /** Languages the page exists in; defaults to all of them */
  locales?: readonly Locale[]
}

const pages: Entry[] = [
  { href: "/", priority: 1, changeFrequency: "monthly" },
  { href: "/services", priority: 0.9, changeFrequency: "monthly" },
  ...serviceSlugs.map((slug): Entry => ({
    href: serviceHref(slug),
    priority: 0.9,
    changeFrequency: "monthly",
    locales: serviceLocales,
  })),
  { href: "/work", priority: 0.8, changeFrequency: "monthly" },
  { href: "/about", priority: 0.7, changeFrequency: "yearly" },
  { href: "/contact", priority: 0.8, changeFrequency: "yearly" },
  { href: "/blog", priority: 0.7, changeFrequency: "weekly" },
  { href: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { href: "/terms", priority: 0.2, changeFrequency: "yearly" },
  ...caseStudies.map(({ slug }): Entry => ({
    href: { pathname: "/work/[slug]", params: { slug } },
    priority: 0.7,
    changeFrequency: "yearly",
  })),
  ...posts.map(({ slug, date }): Entry => ({
    href: { pathname: "/blog/[slug]", params: { slug } },
    priority: 0.6,
    changeFrequency: "yearly",
    lastModified: date,
  })),
]

/** Every page in every language it exists in, each listing its translations. */
export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap(
    ({
      href,
      priority,
      changeFrequency,
      lastModified,
      locales = routing.locales,
    }) =>
      locales.map((locale) => ({
        url: absoluteUrl(locale, href),
        lastModified,
        changeFrequency,
        priority,
        alternates: { languages: languageAlternates(href, locales) },
      }))
  )
}
