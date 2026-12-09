"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import Lenis from "lenis"

/**
 * Inertial smooth scrolling for mouse wheels and trackpads. Touch devices
 * keep native scrolling, and reduced-motion visitors get none of it.
 */
function SmoothScroll() {
  const lenisRef = React.useRef<Lenis | null>(null)
  const pathname = usePathname()
  // Back/forward should restore the old position, not jump to the top
  const historyNav = React.useRef(false)

  React.useEffect(() => {
    const onPopState = () => {
      historyNav.current = true
    }
    window.addEventListener("popstate", onPopState)

    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      matchMedia("(pointer: coarse)").matches
    ) {
      return () => window.removeEventListener("popstate", onPopState)
    }

    const lenis = new Lenis({
      lerp: 0.1,
      autoRaf: true,
      anchors: true,
      // Stops while a dialog (mobile nav, sheet) locks the page's overflow
      autoToggle: true,
      prevent: (node) => node.hasAttribute("data-lenis-prevent"),
    })
    lenisRef.current = lenis
    return () => {
      window.removeEventListener("popstate", onPopState)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  // A new page starts at the top. Lenis keeps its own scroll target, so
  // without this it glides back to where the previous page was left.
  const firstRender = React.useRef(true)
  React.useEffect(() => {
    // The first page load keeps the browser's own scroll restoration
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (historyNav.current) {
      historyNav.current = false
      lenisRef.current?.resize()
      return
    }
    if (window.location.hash) return
    lenisRef.current?.scrollTo(0, { immediate: true, force: true })
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export { SmoothScroll }
