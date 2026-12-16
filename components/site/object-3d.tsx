"use client"

import * as React from "react"

import type { ObjectName } from "@/components/three/mount"
import { cn } from "@/lib/utils"

const motionQuery = "(prefers-reduced-motion: no-preference)"
const desktopQuery = `${motionQuery} and (min-width: 1024px)`

function useMedia(query: string) {
  return React.useSyncExternalStore(
    (onChange) => {
      const media = matchMedia(query)
      media.addEventListener("change", onChange)
      return () => media.removeEventListener("change", onChange)
    },
    () => matchMedia(query).matches,
    () => false
  )
}

/** Waits for the page to load and go quiet, so 3D never delays the content. */
function whenQuiet(run: () => void) {
  if (document.readyState === "complete") return whenIdle(run)
  let cancel: (() => void) | undefined
  const onLoad = () => {
    cancel = whenIdle(run)
  }
  window.addEventListener("load", onLoad, { once: true })
  return () => {
    window.removeEventListener("load", onLoad)
    cancel?.()
  }
}

/** Safari has no requestIdleCallback. */
function whenIdle(run: () => void) {
  if (!window.requestIdleCallback) {
    const id = setTimeout(run, 600)
    return () => clearTimeout(id)
  }
  const id = requestIdleCallback(run, { timeout: 1000 })
  return () => cancelIdleCallback(id)
}

/**
 * A live 3D object. Its still picture (`children`) comes with the page;
 * three.js is downloaded once the page is idle and the object is near, then
 * takes over. Reduced motion and browsers without WebGL keep the still.
 */
function Object3D({
  object,
  desktopOnly = false,
  className,
  handleClassName,
  children,
}: {
  object: ObjectName
  /** Small screens keep the still picture */
  desktopOnly?: boolean
  className?: string
  /** Size and place of the area that can be grabbed to turn the object */
  handleClassName?: string
  children?: React.ReactNode
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const handleRef = React.useRef<HTMLDivElement>(null)
  const [live, setLive] = React.useState(false)
  const moving = useMedia(desktopOnly ? desktopQuery : motionQuery)

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!moving || !canvas) return

    let stopped = false
    let remove: (() => void) | undefined
    let cancelIdle: (() => void) | undefined
    const start = async () => {
      try {
        const { mount } = await import("@/components/three/mount")
        if (stopped) return
        remove = mount(object, {
          canvas,
          handle: handleRef.current,
          onReady: () => setLive(true),
          onFail: () => setLive(false),
        })
      } catch {
        // No WebGL, or the download failed: the still picture stays
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        cancelIdle = whenQuiet(start)
      },
      { rootMargin: "600px 0px" }
    )
    observer.observe(canvas)

    return () => {
      stopped = true
      observer.disconnect()
      cancelIdle?.()
      remove?.()
      setLive(false)
    }
  }, [object, moving])

  return (
    <div className={cn("relative", className)}>
      <div
        className={cn(
          "absolute inset-0 grid place-items-center transition-opacity duration-500",
          live && "opacity-0"
        )}
      >
        {children}
      </div>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 size-full transition-opacity duration-500",
          !live && "opacity-0"
        )}
      />
      {/* pan-y: on touch screens a vertical swipe still scrolls the page */}
      <div
        ref={handleRef}
        aria-hidden="true"
        data-cursor={live ? "drag" : undefined}
        className={cn(
          "absolute inset-y-0 left-1/2 w-full max-w-[380px] -translate-x-1/2 touch-pan-y",
          live ? "cursor-grab active:cursor-grabbing" : "pointer-events-none",
          handleClassName
        )}
      />
    </div>
  )
}

export { Object3D }
