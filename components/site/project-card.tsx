import type * as React from "react"
import { ViewTransition } from "react"

import { Object3D } from "@/components/site/object-3d"
import { ObjectStill } from "@/components/site/object-still"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import type { CaseStudy } from "@/data/case-studies"
import type { Project } from "@/data/projects"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { cn } from "@/lib/utils"

type Href = React.ComponentProps<typeof Link>["href"]

function projectHref(project: Project): Href {
  return project.hasCaseStudy
    ? { pathname: "/work/[slug]", params: { slug: project.slug } }
    : "/work"
}

/** Shared between the Work card image and the case study hero. */
function projectTransitionName(slug: Project["slug"]) {
  return `project-${slug}`
}

/** Exposes a project's tint as CSS variables for the classes below. */
function projectColors({ colors }: Project) {
  return {
    "--project-bg": colors.bg,
    "--project-inner": colors.inner,
    "--project-label": colors.label,
    "--project-body": colors.body,
    "--project-text": colors.text,
  } as React.CSSProperties
}

/**
 * The project on its device in 3D: phones for apps, a laptop for web.
 * Small screens get the same picture as an image.
 */
function ProjectObject({
  project,
  locale,
  sizes,
  priority,
  className,
}: {
  project: Project
  locale: Locale
  sizes: string
  priority?: boolean
  className?: string
}) {
  return (
    <Object3D
      object={project.slug}
      desktopOnly
      className={cn("overflow-hidden", className)}
      handleClassName="max-w-[70%]"
    >
      <ObjectStill
        name={project.slug}
        alt={project.imageAlt[locale]}
        sizes={sizes}
        priority={priority}
        className="p-[7%] lg:p-[7%]"
      />
    </Object3D>
  )
}

/** One project in "Results" on Home: image, story and the numbers. */
function ProjectResult({
  id,
  project,
  results = [],
  resultsLabel,
  readCaseStudy,
  locale,
}: {
  id: string
  project: Project
  /** From the case study; projects without one show no numbers */
  results?: CaseStudy["results"]
  resultsLabel: string
  readCaseStudy: string
  locale: Locale
}) {
  const home = project.home
  if (!home) return null
  const linkClass =
    "text-highlight underline-offset-4 transition-colors hover:underline"

  return (
    <article
      id={id}
      className="flex scroll-mt-28 flex-col gap-8"
      style={projectColors(project)}
    >
      <ProjectObject
        project={project}
        locale={locale}
        sizes="(min-width: 1240px) 812px, (min-width: 1024px) 65vw, 100vw"
        className="aspect-16/10 rounded-[28px] bg-[radial-gradient(120%_90%_at_50%_20%,#33246f,#130d2b)]"
      />
      <div
        className={cn(
          "grid gap-x-12 gap-y-8",
          results.length > 0 && "xl:grid-cols-[1fr_300px]"
        )}
      >
        <div className="flex flex-col gap-4">
          <span className="font-mono text-[13px] text-muted-foreground">
            {home.label[locale]}
          </span>
          <h3 className="text-[clamp(26px,2.6vw,34px)] leading-[1.12] font-semibold tracking-[-0.025em]">
            {home.title[locale]}
          </h3>
          <p className="max-w-[36em] text-[17px] leading-[1.6] text-muted-foreground">
            {home.body[locale]}
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-base font-semibold">
            {project.hasCaseStudy && (
              <Link href={projectHref(project)} className={linkClass}>
                {readCaseStudy}
                <span className="sr-only">: {project.name}</span>{" "}
                <span aria-hidden="true">→</span>
              </Link>
            )}
            {project.links.map((link) => (
              <a
                key={link.label}
                href={link.url[locale]}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                {link.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
        {results.length > 0 && (
          <ul
            aria-label={resultsLabel}
            className="grid content-start gap-x-6 sm:max-xl:grid-cols-3"
          >
            {results.map((result) => (
              <li
                key={result.label.en}
                className="grid grid-cols-[88px_1fr] items-baseline gap-4 border-t py-4 sm:max-xl:grid-cols-1 sm:max-xl:gap-1.5"
              >
                <span className="font-heading text-[28px] leading-none font-bold tracking-[-0.02em] text-highlight">
                  {result.value[locale]}
                </span>
                <span className="text-sm leading-[1.45] text-muted-foreground">
                  {result.label[locale]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}

/** Small card on the service pages: picture, name and a sentence. */
function ProjectCard({
  project,
  locale,
  readCaseStudy,
}: {
  project: Project
  locale: Locale
  readCaseStudy: string
}) {
  const site = project.links[0]
  const linkClass =
    "text-base font-semibold text-highlight underline-offset-4 hover:underline"
  return (
    <article className="flex flex-col gap-4">
      <div className="relative aspect-16/10 overflow-hidden rounded-3xl bg-[radial-gradient(120%_90%_at_50%_20%,#33246f,#130d2b)]">
        <ObjectStill
          name={project.slug}
          alt={project.imageAlt[locale]}
          sizes="(min-width: 1240px) 572px, (min-width: 768px) 50vw, 100vw"
          className="p-[7%] lg:p-[7%]"
        />
      </div>
      <span className="font-mono text-[13px] text-muted-foreground">
        {project.meta[locale]}
      </span>
      <h3 className="text-[26px] leading-[1.12] font-semibold tracking-[-0.025em]">
        {project.name}
      </h3>
      <p className="text-base leading-[1.6] text-muted-foreground">
        {project.body[locale]}
      </p>
      {project.hasCaseStudy ? (
        <Link href={projectHref(project)} className={linkClass}>
          {readCaseStudy}
          <span className="sr-only">: {project.name}</span>{" "}
          <span aria-hidden="true">→</span>
        </Link>
      ) : (
        site && (
          <a
            href={site.url[locale]}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {site.label} <span aria-hidden="true">↗</span>
          </a>
        )
      )}
    </article>
  )
}

/** Large card on the Work page: image left, details right. */
function WorkProjectCard({
  project,
  locale,
  readCaseStudy,
  priority,
}: {
  project: Project
  locale: Locale
  readCaseStudy: string
  priority?: boolean
}) {
  const linkClass =
    "underline underline-offset-4 transition-opacity hover:opacity-70"

  return (
    <Card
      className="grid items-stretch gap-10 rounded-[32px] border-0 bg-(--project-bg) p-[clamp(24px,3vw,40px)] text-(--project-text) ring-0 lg:grid-cols-2"
      style={projectColors(project)}
    >
      {/* Morphs into the case study's hero image on navigation */}
      <ViewTransition
        name={
          project.hasCaseStudy ? projectTransitionName(project.slug) : undefined
        }
        share="morph"
        default="none"
      >
        <ProjectObject
          project={project}
          locale={locale}
          priority={priority}
          sizes="(min-width: 1240px) 560px, (min-width: 1024px) 45vw, 100vw"
          className="aspect-16/10 self-center rounded-[20px] bg-(--project-inner)"
        />
      </ViewTransition>
      <div className="flex flex-col justify-center gap-[18px]">
        <span className="font-mono text-[13px] text-(--project-label)">
          {project.meta[locale]}
        </span>
        <h2 className="text-[clamp(30px,3.2vw,44px)] leading-[1.05] font-bold tracking-[-0.03em]">
          {project.title[locale]}
        </h2>
        <p className="text-[17px] leading-[1.6] text-(--project-body)">
          {project.body[locale]}
        </p>
        <div className="flex flex-wrap gap-2">
          {project.tags[locale].map((tag) => (
            <Badge
              key={tag}
              variant="tag"
              className="bg-(--project-inner) text-(--project-text)"
            >
              {tag}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 pt-1.5 text-base font-semibold">
          {project.hasCaseStudy && (
            <Link href={projectHref(project)} className={linkClass}>
              {readCaseStudy} →
            </Link>
          )}
          {project.links.map((link) => (
            <a
              key={link.label}
              href={link.url[locale]}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {link.label} ↗
            </a>
          ))}
        </div>
      </div>
    </Card>
  )
}

export {
  projectTransitionName,
  projectColors,
  projectHref,
  ProjectCard,
  ProjectResult,
  WorkProjectCard,
}
