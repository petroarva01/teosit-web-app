"use client"

import * as React from "react"
import {
  MotionConfig,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type Variants,
} from "motion/react"

import { cn } from "@/lib/utils"

const ease = [0.2, 0.7, 0.2, 1] as const

/** Disables transform animations app-wide when the OS asks for reduced motion. */
function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

const revealVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease, staggerChildren: 0.06 },
  },
}

/** Fades a section in once it scrolls into view; RevealItem children stagger by 60ms. */
function Reveal({
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.section>) {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={revealVariants}
      className={className}
      {...props}
    >
      {children}
    </motion.section>
  )
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
}

function RevealItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.div>) {
  return (
    <motion.div variants={itemVariants} className={className} {...props}>
      {children}
    </motion.div>
  )
}

/** Gentle infinite bob used by the hero project cards. */
function Float({
  duration,
  delay = 0,
  tilt = 0,
  className,
  children,
}: {
  duration: number
  delay?: number
  tilt?: number
  className?: string
  children: React.ReactNode
}) {
  return (
    <motion.div
      className={className}
      style={{ rotate: tilt }}
      animate={{ y: [0, -14, 0] }}
      // A negative delay starts the loop partway through, so the cards drift out of sync
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  )
}

/**
 * Moves its children against the scroll while they cross the viewport.
 * `speed` is the total travel in px: positive drifts up, negative down.
 */
function Parallax({
  speed = 80,
  scale,
  className,
  children,
}: {
  speed?: number
  /** Optional zoom-out over the same scroll range, e.g. [1.15, 1] */
  scale?: [number, number]
  className?: string
  children: React.ReactNode
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })
  const y = useTransform(scrollYProgress, [0, 1], [speed / 2, -speed / 2])
  const s = useTransform(scrollYProgress, [0, 1], scale ?? [1, 1])

  return (
    <motion.div
      ref={ref}
      className={className}
      style={reduced ? undefined : { y, scale: s }}
    >
      {children}
    </motion.div>
  )
}

/**
 * Infinite marquee that speeds up with scroll velocity and flips direction
 * with the scroll direction. Children are rendered twice for a seamless loop.
 */
function VelocityMarquee({
  /** Base speed in % of the track per second */
  speed = 2,
  className,
  children,
}: {
  speed?: number
  className?: string
  children: React.ReactNode
}) {
  const reduced = useReducedMotion()
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const velocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(velocity, { damping: 50, stiffness: 400 })
  const factor = useTransform(smoothVelocity, [-1500, 0, 1500], [-4, 0, 4], {
    clamp: false,
  })
  const direction = React.useRef(1)
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`)

  useAnimationFrame((_, delta) => {
    if (reduced) return
    const f = factor.get()
    if (f < 0) direction.current = -1
    else if (f > 0) direction.current = 1
    const move = direction.current * speed * (delta / 1000) * (1 + Math.abs(f))
    baseX.set(baseX.get() - move)
  })

  return (
    <motion.div className={cn("flex w-max", className)} style={{ x }}>
      {children}
      <div aria-hidden="true" className="contents">
        {children}
      </div>
    </motion.div>
  )
}

function wrap(min: number, max: number, v: number) {
  const range = max - min
  return ((((v - min) % range) + range) % range) + min
}

export { MotionProvider, Reveal, RevealItem, Float, Parallax, VelocityMarquee }
