"use client"

import * as React from "react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"

const MAX_TILT = 6 // degrees
const interactive = "a, button, [role='button'], label, summary, [data-cursor]"

type CursorState = "default" | "hover" | "view" | "drag"

/**
 * One listener for every pointer effect on the site (desktop mice only):
 * - a dot plus a trailing halo of light that follows the cursor
 * - `data-spotlight` elements get --mx/--my for a glow under the cursor
 * - `data-cursor="view" | "drag"` turns the halo into a labelled circle
 * - `data-tilt` elements get --rx/--ry to lean toward the cursor
 * Server components opt in with a data attribute, no client wrapper needed.
 */
function PointerEffects() {
  const reduced = useReducedMotion()
  const [enabled, setEnabled] = React.useState(false)
  const [state, setState] = React.useState<CursorState>("default")
  const [visible, setVisible] = React.useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const haloX = useSpring(x, { stiffness: 140, damping: 20, mass: 0.6 })
  const haloY = useSpring(y, { stiffness: 140, damping: 20, mass: 0.6 })

  React.useEffect(() => {
    const query = matchMedia("(hover: hover) and (pointer: fine)")
    const update = () => setEnabled(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  React.useEffect(() => {
    if (!enabled) return

    let spotlight: HTMLElement | null = null
    let tilt: HTMLElement | null = null

    const release = (el: HTMLElement | null, kind: "spotlight" | "tilt") => {
      if (!el) return
      el.removeAttribute("data-pointer")
      if (kind === "tilt") {
        el.style.removeProperty("--rx")
        el.style.removeProperty("--ry")
      }
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)

      const target = e.target instanceof Element ? e.target : null

      const nextSpotlight =
        target?.closest<HTMLElement>("[data-spotlight]") ?? null
      if (nextSpotlight !== spotlight) {
        release(spotlight, "spotlight")
        spotlight = nextSpotlight
        spotlight?.setAttribute("data-pointer", "")
      }
      if (spotlight) {
        const r = spotlight.getBoundingClientRect()
        spotlight.style.setProperty("--mx", `${e.clientX - r.left}px`)
        spotlight.style.setProperty("--my", `${e.clientY - r.top}px`)
      }

      const nextTilt = reduced
        ? null
        : (target?.closest<HTMLElement>("[data-tilt]") ?? null)
      if (nextTilt !== tilt) {
        release(tilt, "tilt")
        tilt = nextTilt
        tilt?.setAttribute("data-pointer", "")
      }
      if (tilt) {
        const r = tilt.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width - 0.5
        const py = (e.clientY - r.top) / r.height - 0.5
        tilt.style.setProperty("--rx", `${(-py * MAX_TILT).toFixed(2)}deg`)
        tilt.style.setProperty("--ry", `${(px * MAX_TILT).toFixed(2)}deg`)
      }

      const hit = target?.closest<HTMLElement>(interactive)
      const kind = hit?.dataset.cursor
      setState(
        kind === "view" || kind === "drag" ? kind : hit ? "hover" : "default"
      )
    }

    const onLeave = () => {
      setVisible(false)
      release(spotlight, "spotlight")
      release(tilt, "tilt")
      spotlight = null
      tilt = null
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      onLeave()
    }
  }, [enabled, reduced, x, y])

  if (!enabled) return null

  const labelled = state === "view" || state === "drag"
  const haloSize = labelled ? 96 : state === "hover" ? 64 : 36

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] transition-opacity duration-300"
      style={{ opacity: visible ? 1 : 0 }}
    >
      {/* Trailing halo of light */}
      <motion.div
        className="absolute top-0 left-0 grid place-items-center rounded-full"
        style={{ x: haloX, y: haloY, translateX: "-50%", translateY: "-50%" }}
        animate={{ width: haloSize, height: haloSize }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
      >
        <span
          className={
            labelled
              ? "absolute inset-0 rounded-full bg-primary/90 shadow-[0_0_40px_rgb(168_85_247/0.6)] transition-colors duration-300"
              : "absolute inset-0 rounded-full border border-highlight/50 bg-[radial-gradient(closest-side,rgb(240_171_252/0.35),rgb(168_85_247/0.12)_60%,transparent)] transition-colors duration-300"
          }
        />
        <AnimatePresence>
          {labelled && (
            <motion.span
              key={state}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              className="relative text-xl font-semibold text-white"
            >
              {state === "view" ? "↗" : "↔"}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      {/* Precise dot */}
      <motion.div
        className="absolute top-0 left-0 size-1.5 rounded-full bg-highlight"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
        animate={{ scale: state === "default" ? 1 : 0 }}
      />
    </div>
  )
}

export { PointerEffects }
