"use client"

import * as React from "react"
import { motion, useScroll, useTransform, type MotionValue } from "motion/react"

import { Object3D } from "@/components/site/object-3d"
import { ObjectStill } from "@/components/site/object-still"
import { Link } from "@/i18n/navigation"

const objects = {
  mobile: "phones",
  web: "laptop",
  ai: "board",
  outsourcing: "team",
} as const

type Service = {
  key: keyof typeof objects
  title: string
  body: string
  href: React.ComponentProps<typeof Link>["href"]
}

/**
 * The four services as wide cards. On large screens each one sticks and the
 * next slides over it while it tips back. Must not sit inside an element
 * with hidden overflow, or the cards won't stick.
 */
function ServiceStack({ items }: { items: Service[] }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  })
  return (
    <div ref={ref} className="flex flex-col gap-5 lg:gap-10">
      {items.map((item, i) => (
        <ServiceCard
          key={item.key}
          item={item}
          index={i}
          total={items.length}
          progress={scrollYProgress}
        />
      ))}
    </div>
  )
}

function ServiceCard({
  item,
  index,
  total,
  progress,
}: {
  item: Service
  index: number
  total: number
  progress: MotionValue<number>
}) {
  // Tips back while the next card covers it; the last one never does
  const last = index === total - 1
  const range = [index / total, (index + 1) / total]
  const scale = useTransform(progress, range, [1, last ? 1 : 0.9])
  const rotateX = useTransform(progress, range, [0, last ? 0 : -9])
  const shade = useTransform(progress, range, [0, last ? 0 : 0.6])
  const object = objects[item.key]

  return (
    <div
      className="lg:sticky motion-reduce:lg:static"
      style={{ top: 108 + index * 14 }}
    >
      <motion.article
        data-spotlight
        style={{ scale, rotateX, transformPerspective: 1400 }}
        className="relative grid origin-top overflow-hidden rounded-[28px] border bg-card motion-reduce:transform-none! max-lg:transform-none! lg:h-[min(520px,calc(100svh-180px))] lg:grid-cols-2"
      >
        <div className="flex flex-col justify-end gap-4 p-8 max-lg:order-2 max-lg:pt-2 sm:p-12 sm:max-lg:pt-2">
          <h3 className="text-[clamp(32px,4vw,54px)] leading-[1.04] font-bold tracking-[-0.03em]">
            {item.title}
          </h3>
          <p className="max-w-[28em] text-lg leading-[1.55] text-muted-foreground">
            {item.body}
          </p>
          <Link
            href={item.href}
            aria-label={item.title}
            className="mt-2 grid size-14 place-items-center rounded-full border border-input text-2xl text-highlight transition-colors hover:border-highlight hover:bg-secondary"
          >
            <span aria-hidden="true">→</span>
          </Link>
        </div>
        <Object3D
          object={object}
          desktopOnly
          className="h-[300px] sm:h-[380px] lg:h-full"
          handleClassName="max-w-none"
        >
          <ObjectStill name={object} />
        </Object3D>
        <motion.div
          aria-hidden="true"
          style={{ opacity: shade }}
          className="pointer-events-none absolute inset-0 bg-background motion-reduce:hidden max-lg:hidden"
        />
      </motion.article>
    </div>
  )
}

export { ServiceStack }
