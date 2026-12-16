"use client"

import type * as React from "react"
import { useParams } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { serviceLocales } from "@/data/service-slugs"
import { Link, usePathname } from "@/i18n/navigation"
import { routing, type Locale } from "@/i18n/routing"
import { cn } from "@/lib/utils"

type Href = React.ComponentProps<typeof Link>["href"]

/** The same page in another language, or the closest one that exists there. */
function hrefIn(locale: Locale, pathname: string, params: object) {
  if (pathname === "/services/[slug]" && !serviceLocales.includes(locale)) {
    return "/services"
  }
  return { pathname, params } as Href
}

/** EN / SR pill switch that keeps the visitor on the same page. */
function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations("Header")
  const locale = useLocale()
  const pathname = usePathname()
  const params = useParams()

  return (
    <ToggleGroup
      value={[locale]}
      spacing={0.5}
      aria-label={t("language")}
      className={cn(
        "rounded-full border border-input p-[3px] font-mono text-xs",
        className
      )}
    >
      {routing.locales.map((l) => (
        <ToggleGroupItem
          key={l}
          value={l}
          nativeButton={false}
          render={
            <Link
              href={hrefIn(l, pathname, params)}
              locale={l}
              lang={l}
              aria-current={l === locale ? "true" : undefined}
            />
          }
          className={cn(
            "h-auto min-w-0 rounded-full px-2.5 py-1.5 text-xs font-medium text-muted-foreground uppercase hover:bg-transparent hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background data-pressed:bg-foreground data-pressed:text-background"
          )}
        >
          {l}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export { LocaleSwitcher }
