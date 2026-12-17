"use client"

import * as React from "react"
import { MoonIcon, SunIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { themeStorageKey } from "@/lib/theme-script"

function toggleTheme() {
  const root = document.documentElement
  const theme = root.dataset.theme === "light" ? "dark" : "light"
  root.dataset.theme = theme
  try {
    localStorage.setItem(themeStorageKey, theme)
  } catch {
    // Storage is blocked: the choice lasts until the next page load
  }
}

/** Light / dark switch. CSS picks the icon, so the server HTML always fits. */
function ThemeToggle() {
  const t = useTranslations("Header")

  // A language change renders a new <html> without the script's attribute
  React.useLayoutEffect(() => {
    if (document.documentElement.dataset.theme) return
    let saved: string | null = null
    try {
      saved = localStorage.getItem(themeStorageKey)
    } catch {
      // Storage is blocked: fall back to the device
    }
    const device = matchMedia("(prefers-color-scheme: light)").matches
    document.documentElement.dataset.theme =
      saved ?? (device ? "light" : "dark")
  }, [])

  return (
    <Button
      variant="outline"
      size="icon-lg"
      aria-label={t("theme")}
      title={t("theme")}
      onClick={toggleTheme}
      className="rounded-full border-input bg-transparent"
    >
      <SunIcon className="light:hidden" />
      <MoonIcon className="hidden light:block" />
    </Button>
  )
}

export { ThemeToggle }
