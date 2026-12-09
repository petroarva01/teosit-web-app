"use client"

import * as React from "react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"

import { cn } from "@/lib/utils"

/** Pulls its child a few pixels toward a hovering mouse, then springs back. */
function Magnetic({
  strength = 0.35,
  max = 12,
  className,
  children,
}: {
  /** Share of the cursor's distance from the center that is followed */
  strength?: number
  /** Furthest the child moves, in px */
  max?: number
  className?: string
  children: React.ReactNode
}) {
  const reduced = useReducedMotion()
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })

  const clamp = (v: number) => Math.max(-max, Math.min(max, v))

  return (
    <motion.div
      className={cn("inline-flex", className)}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return
        const r = e.currentTarget.getBoundingClientRect()
        x.set(clamp((e.clientX - (r.left + r.width / 2)) * strength))
        y.set(clamp((e.clientY - (r.top + r.height / 2)) * strength))
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}

export { Magnetic }
