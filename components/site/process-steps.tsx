"use client"

import * as React from "react"
import { motion, useMotionValueEvent, useScroll } from "motion/react"

import { Object3D } from "@/components/site/object-3d"
import { ObjectStill } from "@/components/site/object-still"
import { container } from "@/components/site/section"
import { cn } from "@/lib/utils"

type Step = { label: string; title: string; body: string }

/**
 * "How we work": the section pins for almost two screens while a phone
 * comes together, one layer per step. With reduced motion it is a plain
 * list next to a picture.
 */
function ProcessSteps({
  heading,
  steps,
}: {
  heading: React.ReactNode
  steps: Step[]
}) {
  const ref = React.useRef<HTMLElement>(null)
  const [active, setActive] = React.useState(0)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  })
  useMotionValueEvent(scrollYProgress, "change", (p) =>
    setActive(Math.min(steps.length - 1, Math.floor(p * steps.length)))
  )

  return (
    <section
      ref={ref}
      id="process"
      data-track
      className="relative mt-[120px] motion-safe:h-[280svh]"
    >
      <div className="top-0 motion-safe:sticky motion-safe:h-svh motion-safe:overflow-hidden">
        <div
          className={cn(
            container,
            "relative flex h-full flex-col gap-4 pt-24 pb-8 lg:justify-center lg:gap-10 lg:pt-28 lg:pb-12"
          )}
        >
          <div className="relative z-1 lg:max-w-[50%]">{heading}</div>
          <Object3D
            object="layers"
            // On the light theme the see-through layers need a dark backdrop
            className="min-h-[260px] flex-1 lg:absolute lg:inset-y-0 lg:right-0 lg:w-[56%] light:rounded-[28px] light:bg-[radial-gradient(120%_90%_at_50%_20%,#33246f,#130d2b)] light:lg:top-28 light:lg:right-8 light:lg:bottom-12 light:lg:w-[50%]"
            handleClassName="max-w-[460px]"
          >
            <ObjectStill name="layers" />
          </Object3D>
          <ol className="relative z-1 grid motion-reduce:gap-8 lg:w-[42%]">
            {steps.map((step, i) => {
              const current = i === active
              return (
                <li
                  key={step.title}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    // Small screens: one step at a time, in the same place
                    "relative flex flex-col gap-1.5 pl-6 transition-opacity duration-500 motion-reduce:opacity-100! max-lg:motion-safe:[grid-area:1/1] lg:gap-2 lg:py-4",
                    current
                      ? "opacity-100"
                      : "opacity-0 lg:opacity-60 light:lg:opacity-80"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-y-0 left-0 w-0.5 bg-border transition-colors duration-500",
                      i <= active && "bg-highlight"
                    )}
                  />
                  <span className="font-mono text-[13px] text-highlight">
                    {step.label}
                  </span>
                  <h3 className="text-2xl font-semibold">{step.title}</h3>
                  <p className="text-base leading-[1.5] text-muted-foreground">
                    {step.body}
                  </p>
                </li>
              )
            })}
          </ol>
          <motion.div
            aria-hidden="true"
            style={{ scaleX: scrollYProgress }}
            className="h-0.5 origin-left bg-linear-to-r from-[#60A5FA] via-[#A855F7] to-[#F0ABFC] motion-reduce:hidden lg:hidden"
          />
        </div>
      </div>
    </section>
  )
}

export { ProcessSteps }
