"use client"

import * as React from "react"
import Image, { type StaticImageData } from "next/image"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"

import { Link } from "@/i18n/navigation"

type Item = {
  slug: string
  name: string
  meta: string
  href: React.ComponentProps<typeof Link>["href"]
  image: { src: StaticImageData; alt: string }
  bg: string
}

/**
 * A plain list of every project. On desktop the hovered project's image
 * floats next to the cursor and trails it.
 */
function ProjectIndex({ label, items }: { label: string; items: Item[] }) {
  const reduced = useReducedMotion()
  const [active, setActive] = React.useState<string | null>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 160, damping: 22 })
  const sy = useSpring(y, { stiffness: 160, damping: 22 })
  const activeItem = items.find((item) => item.slug === active)

  return (
    <div className="flex flex-col gap-4">
      <span className="font-mono text-[13px] text-muted-foreground uppercase">
        {label}
      </span>
      <div
        ref={listRef}
        className="relative"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return
          const r = listRef.current!.getBoundingClientRect()
          x.set(e.clientX - r.left)
          y.set(e.clientY - r.top)
        }}
        onPointerLeave={() => setActive(null)}
      >
        <ul className="border-t">
          {items.map((item, i) => (
            <li key={item.slug} className="border-b">
              <Link
                href={item.href}
                data-cursor="view"
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setActive(item.slug)
                }}
                className="group flex items-baseline gap-6 py-6 transition-colors sm:py-7"
              >
                <span className="w-8 font-mono text-[13px] text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-heading text-[clamp(28px,4vw,48px)] leading-none font-semibold tracking-[-0.03em] transition-[translate,color] duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:translate-x-3 group-hover:text-primary motion-reduce:transition-none motion-reduce:group-hover:translate-x-0">
                  {item.name}
                </span>
                <span className="ml-auto hidden text-right font-mono text-[13px] text-muted-foreground sm:block">
                  {item.meta}
                </span>
                <span
                  aria-hidden="true"
                  className="text-xl transition-transform duration-500 group-hover:rotate-45"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Floating preview (decorative; the links carry the names) */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-10 hidden lg:block"
          style={{
            x: reduced ? x : sx,
            y: reduced ? y : sy,
          }}
        >
          <AnimatePresence>
            {activeItem && (
              <motion.div
                key={activeItem.slug}
                initial={{ opacity: 0, scale: 0.8, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
                className="absolute top-0 left-0 h-[220px] w-[340px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[20px] shadow-[0_30px_60px_-20px_rgba(27,25,54,0.45)]"
                style={{ backgroundColor: activeItem.bg }}
              >
                <Image
                  src={activeItem.image.src}
                  alt=""
                  fill
                  sizes="340px"
                  className="object-cover object-top"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}

export { ProjectIndex }
