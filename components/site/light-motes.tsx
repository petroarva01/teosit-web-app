"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// Logo gradient, deeper on the light theme so the specks stay visible
const palettes = {
  dark: ["96,165,250", "168,85,247", "240,171,252"],
  light: ["59,130,246", "124,58,237", "192,38,211"],
}

type Mote = {
  x: number
  y: number
  r: number
  speed: number
  drift: number
  phase: number
  /** Index into the theme's palette */
  color: number
  alpha: number
}

/**
 * Specks of light drifting slowly upward on a 2D canvas. Pauses while off
 * screen or in a background tab; renders nothing for reduced motion.
 */
function LightMotes({
  count = 40,
  className,
}: {
  count?: number
  className?: string
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)

  React.useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    // Fewer motes on small screens
    const total = window.innerWidth < 768 ? Math.round(count * 0.5) : count
    let width = 0
    let height = 0
    let motes: Mote[] = []

    const spawn = (anywhere: boolean): Mote => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : height + 10,
      r: 0.8 + Math.random() * 2.2,
      speed: 0.05 + Math.random() * 0.12,
      drift: 0.3 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      color: Math.floor(Math.random() * palettes.dark.length),
      alpha: 0.55 + Math.random() * 0.45,
    })

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      motes = Array.from({ length: total }, () => spawn(true))
    }

    let frame = 0
    let visible = false
    let t = 0

    const draw = () => {
      t += 1
      ctx.clearRect(0, 0, width, height)
      const light = document.documentElement.dataset.theme === "light"
      const colors = palettes[light ? "light" : "dark"]
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i]
        m.y -= m.speed
        const x = m.x + Math.sin(t * 0.003 * m.drift + m.phase) * 14
        // Fade in from the bottom and out toward the top
        const life = Math.min(1, (height - m.y) / 80, m.y / (height * 0.5))
        // Dark specks on a light page stand out more than light on dark
        const a = Math.max(0, m.alpha * life * (light ? 0.6 : 1))
        const glow = ctx.createRadialGradient(x, m.y, 0, x, m.y, m.r * 4)
        glow.addColorStop(0, `rgba(${colors[m.color]},${a})`)
        // A crisp core, so it reads as a point of light and not a smudge
        glow.addColorStop(0.22, `rgba(${colors[m.color]},${a * 0.85})`)
        glow.addColorStop(0.4, `rgba(${colors[m.color]},${a * 0.28})`)
        glow.addColorStop(1, `rgba(${colors[m.color]},0)`)
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(x, m.y, m.r * 4, 0, Math.PI * 2)
        ctx.fill()
        if (m.y < -10) motes[i] = spawn(false)
      }
      frame = requestAnimationFrame(draw)
    }

    const start = () => {
      if (!frame && visible && !document.hidden)
        frame = requestAnimationFrame(draw)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    io.observe(canvas)
    const onVisibility = () => (document.hidden ? stop() : start())
    document.addEventListener("visibilitychange", onVisibility)

    return () => {
      stop()
      resizeObserver.disconnect()
      io.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [count])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 size-full",
        className
      )}
    />
  )
}

export { LightMotes }
