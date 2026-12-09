"use client"

import * as React from "react"
import {
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react"

import { cn } from "@/lib/utils"

type Step = { label: string; title: string; body: string }

/**
 * "How we work": on large screens the section pins while a line of light
 * runs through the steps, lighting each one as the visitor scrolls.
 * Smaller screens get a plain list.
 */
function ProcessSteps({
  heading,
  steps,
}: {
  heading: React.ReactNode
  steps: Step[]
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  })
  // Leave a little dwell time at both ends of the pinned range
  const progress = useTransform(scrollYProgress, [0.05, 0.85], [0, 1])
  const lineWidth = useMotionTemplate`${useTransform(progress, (p) => p * 100)}%`

  return (
    <div ref={ref} className="relative lg:h-[260vh]">
      <div className="flex flex-col gap-12 lg:sticky lg:top-0 lg:flex lg:h-screen lg:justify-center">
        {heading}
        <div className="relative">
          {/* Track and its glowing fill (large screens only) */}
          <div
            aria-hidden="true"
            className="absolute top-0 right-0 left-0 hidden h-0.5 bg-border lg:block"
          >
            <motion.div
              className="relative h-full bg-linear-to-r from-[#60A5FA] via-[#A855F7] to-[#F0ABFC]"
              style={{ width: lineWidth }}
            >
              <span className="absolute top-1/2 right-0 size-3 translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F0ABFC] shadow-[0_0_24px_6px_rgb(168_85_247/0.55)]" />
            </motion.div>
          </div>
          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <ProcessStep
                key={step.title}
                step={step}
                index={i}
                total={steps.length}
                progress={progress}
              />
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}

function ProcessStep({
  step,
  index,
  total,
  progress,
}: {
  step: Step
  index: number
  total: number
  progress: MotionValue<number>
}) {
  // Each step lights up as the line reaches the start of its column
  const start = index / total
  const opacity = useTransform(progress, [start - 0.05, start + 0.05], [0.3, 1])
  const glow = useTransform(progress, [start - 0.05, start + 0.05], [0, 1])
  const last = index === total - 1

  return (
    <li className="relative flex flex-col gap-3 border-t-2 border-foreground pt-5 lg:border-transparent lg:pt-8">
      <motion.span
        aria-hidden="true"
        className="absolute -top-px left-0 hidden size-2.5 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_18px_4px_rgb(168_85_247/0.5)] lg:block"
        style={{ opacity: glow, scale: glow }}
      />
      {/* Opacity only applies on large screens, where the section is pinned */}
      <motion.div
        className="flex flex-col gap-3 max-lg:opacity-100!"
        style={{ opacity }}
      >
        <span
          className={cn(
            "font-mono text-[13px]",
            last ? "text-primary" : "text-muted-foreground"
          )}
        >
          {step.label}
        </span>
        <h3 className="text-2xl font-semibold">{step.title}</h3>
        <p className="text-base leading-[1.55] text-muted-foreground">
          {step.body}
        </p>
      </motion.div>
    </li>
  )
}

export { ProcessSteps }
