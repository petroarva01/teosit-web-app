"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/** Sticky list next to the results; marks the project being read. */
function ResultsNav({
  label,
  items,
}: {
  label: string
  items: { id: string; name: string; meta?: string }[]
}) {
  const [active, setActive] = React.useState(items[0]?.id)

  React.useEffect(() => {
    // A project is active while it crosses the middle of the screen
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    )
    for (const { id } of items) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [items])

  return (
    <nav
      aria-label={label}
      className="sticky top-28 hidden self-start lg:block"
    >
      <ol className="border-b">
        {items.map((item, i) => {
          const current = item.id === active
          return (
            <li
              key={item.id}
              className={cn(
                "border-t transition-colors",
                current && "border-highlight"
              )}
            >
              <a
                href={`#${item.id}`}
                aria-current={current ? "true" : undefined}
                className={cn(
                  "flex gap-5 py-5 transition-colors hover:text-foreground",
                  current ? "text-foreground" : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "pt-1 font-mono text-[13px]",
                    current && "text-highlight"
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex flex-col gap-1">
                  <span className="font-heading text-xl font-semibold">
                    {item.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {item.meta}
                  </span>
                </span>
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export { ResultsNav }
