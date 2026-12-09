import type * as React from "react"

import { cn } from "@/lib/utils"

type Rgb = "blue" | "violet" | "pink" | "white"

const rgb: Record<Rgb, string> = {
  blue: "var(--light-blue)",
  violet: "var(--light-violet)",
  pink: "var(--light-pink)",
  white: "255 255 255",
}

type Ray = {
  /** Horizontal position of the beam's top, in % of the container */
  left: number
  width: number
  angle: number
  color: Rgb
  alpha?: number
  duration?: number
  delay?: number
}

/** Beams fanning out from a point above the hero's right side. */
const heroRays: Ray[] = [
  { left: 52, width: 140, angle: 18, color: "blue", duration: 9 },
  { left: 60, width: 220, angle: 8, color: "violet", alpha: 0.2, delay: -3 },
  { left: 66, width: 120, angle: -2, color: "pink", alpha: 0.28, duration: 7 },
  { left: 72, width: 260, angle: -12, color: "violet", alpha: 0.16, delay: -5 },
  { left: 78, width: 110, angle: -22, color: "blue", duration: 11, delay: -2 },
  { left: 40, width: 90, angle: 28, color: "pink", alpha: 0.18, duration: 12 },
]

/** Softer, white beams for dark or purple surfaces (CTA band, case studies). */
const bandRays: Ray[] = [
  { left: 18, width: 160, angle: 14, color: "white", alpha: 0.18 },
  { left: 38, width: 90, angle: 4, color: "pink", alpha: 0.3, delay: -4 },
  { left: 62, width: 220, angle: -8, color: "white", alpha: 0.14, delay: -2 },
  {
    left: 84,
    width: 120,
    angle: -18,
    color: "blue",
    alpha: 0.22,
    duration: 11,
  },
]

/**
 * Shafts of light falling from above — the "Teos" motif. Pure CSS, so it
 * paints with the server HTML and costs no JavaScript.
 */
function GodRays({
  variant = "hero",
  className,
}: {
  variant?: "hero" | "band"
  className?: string
}) {
  const rays = variant === "hero" ? heroRays : bandRays
  return (
    <div
      aria-hidden="true"
      className={cn(
        "god-rays pointer-events-none absolute inset-0 overflow-hidden",
        className
      )}
    >
      {rays.map((ray, i) => (
        <span
          key={i}
          className="god-ray"
          style={
            {
              left: `${ray.left}%`,
              width: ray.width,
              marginLeft: -ray.width / 2,
              "--ray-angle": `${ray.angle}deg`,
              "--ray-color": rgb[ray.color],
              "--ray-alpha": ray.alpha,
              "--ray-duration": ray.duration && `${ray.duration}s`,
              "--ray-delay": ray.delay && `${ray.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}

/** Soft breathing glow, centered on its (left, top) position. */
function Halo({
  className,
  style,
}: {
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("halo pointer-events-none", className)}
      style={style}
    />
  )
}

export { GodRays, Halo }
