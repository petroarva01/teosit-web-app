import type { Locale } from "@/i18n/routing"

/** One landing page per thing people search for. */
export const serviceSlugs = [
  "react-native-app-development",
  "fintech-app-development",
  "app-rescue-and-takeover",
  "hire-react-native-developers",
  "web-app-saas-development",
  "ai-automation",
] as const

export type ServiceSlug = (typeof serviceSlugs)[number]

/**
 * Languages the landing pages are written in. The others keep linking to the
 * sections of /services.
 */
export const serviceLocales: Locale[] = ["en"]

/** Landing pages behind each section of /services, the main one first. */
export const sectionServices = {
  mobile: [
    "react-native-app-development",
    "fintech-app-development",
    "app-rescue-and-takeover",
  ],
  web: ["web-app-saas-development"],
  backend: [],
  ai: ["ai-automation"],
  design: [],
  outsourcing: ["hire-react-native-developers"],
} as const satisfies Record<string, ServiceSlug[]>

export type ServiceSection = keyof typeof sectionServices

export function serviceHref(slug: ServiceSlug) {
  return { pathname: "/services/[slug]", params: { slug } } as const
}

/** Where a section's card leads: its landing page, else the section itself. */
export function sectionHref(section: ServiceSection, locale: Locale) {
  const slug: ServiceSlug | undefined = sectionServices[section][0]
  return slug && serviceLocales.includes(locale)
    ? serviceHref(slug)
    : ({ pathname: "/services", hash: section } as const)
}
