import * as React from "react"

type Tag = "h1" | "h2" | "h3" | "p" | "span"

/**
 * Page heading that rises word by word on first paint, in pure CSS. Screen
 * readers get the plain text; the animated words are aria-hidden.
 */
function SplitText({
  text,
  as: Component = "span",
  delay = 0,
  className,
}: {
  text: string
  as?: Tag
  /** Before the first word starts, in ms */
  delay?: number
  className?: string
}) {
  const words = text.split(/\s+/).filter(Boolean)

  return (
    <Component className={className}>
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
