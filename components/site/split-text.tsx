"use client"

import * as React from "react"
import { useInView } from "motion/react"

type Tag = "h1" | "h2" | "h3" | "p" | "span"

/**
 * Reveals a heading word by word, each rising out of its own mask.
 * - trigger "mount": pure CSS, runs on first paint (above-the-fold headings)
 * - trigger "view": runs once the heading scrolls into view
 * Screen readers get the plain text; the animated words are aria-hidden.
 */
function SplitText({
  text,
  as: Component = "span",
  trigger = "view",
  delay = 0,
  className,
}: {
  text: string
  as?: Tag
  trigger?: "mount" | "view"
  /** Before the first word starts, in ms */
  delay?: number
  className?: string
}) {
  const ref = React.useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const words = text.split(/\s+/).filter(Boolean)

  return (
    <Component
      ref={ref as React.Ref<never>}
      className={className}
      data-split={trigger}
      data-shown={trigger === "view" && inView ? "" : undefined}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <React.Fragment key={i}>
            <span className="split-mask">
              <span
                className="split-word"
                style={{ "--i": i, "--d": `${delay}ms` } as React.CSSProperties}
              >
                {word}
              </span>
            </span>
            {i < words.length - 1 && " "}
          </React.Fragment>
        ))}
      </span>
    </Component>
  )
}

export { SplitText }
