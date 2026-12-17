"use client"

import * as React from "react"

/**
 * Soft glow under the mouse inside `data-spotlight` elements: sets --mx/--my
 * on the hovered one (see globals.css). Server components opt in with the
 * data attribute, no client wrapper needed.
 */
function PointerEffects() {
  React.useEffect(() => {
    let spotlight: HTMLElement | null = null

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      const target = e.target instanceof Element ? e.target : null
      const next = target?.closest<HTMLElement>("[data-spotlight]") ?? null
      if (next !== spotlight) {
        spotlight?.removeAttribute("data-pointer")
        spotlight = next
        spotlight?.setAttribute("data-pointer", "")
      }
      if (spotlight) {
        const r = spotlight.getBoundingClientRect()
        spotlight.style.setProperty("--mx", `${e.clientX - r.left}px`)
        spotlight.style.setProperty("--my", `${e.clientY - r.top}px`)
      }
    }
    const onLeave = () => {
      spotlight?.removeAttribute("data-pointer")
      spotlight = null
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      onLeave()
    }
  }, [])

  return null
}

export { PointerEffects }
