import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { hasLocale } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { ContactForm } from "@/components/site/contact-form"
import { Faq } from "@/components/site/faq"
import {
  areaServed,
  breadcrumbs,
  JsonLd,
  organizationId,
} from "@/components/site/json-ld"
import { Object3D } from "@/components/site/object-3d"
import { ObjectStill } from "@/components/site/object-still"
import { postHref } from "@/components/site/post-card"
import { ProjectCard, ProjectResult } from "@/components/site/project-card"
import {
  ArrowLink,
  container,
  SectionTitle,
  TriangleIcon,
} from "@/components/site/section"
import { SplitText } from "@/components/site/split-text"
import { Button } from "@/components/ui/button"
import { getPost } from "@/data/blog"
import { getCaseStudy } from "@/data/case-studies"
import { getProject } from "@/data/projects"
import { serviceHref, serviceLocales, serviceSlugs } from "@/data/service-slugs"
import { getService, servicesIn } from "@/data/services"
import { Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { absoluteUrl, ogImage, pageMetadata } from "@/lib/seo"
import { cn } from "@/lib/utils"

export const dynamicParams = false

// Every slug for every language: returning none for one language makes
// Next.js skip the others too. Untranslated pages 404 below.
export function generateStaticParams() {
  return serviceSlugs.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/services/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const service = getService(slug)
  const content = service?.content[locale]
  if (!service || !content) return {}
  return pageMetadata({
    locale,
    href: serviceHref(service.slug),
    locales: serviceLocales,
    title: content.metaTitle,
    description: content.metaDescription,
    image: ogImage.service(locale, service.slug),
  })
}

export default async function ServicePage({
  params,
}: PageProps<"/[locale]/services/[slug]">) {
  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const service = getService(slug)
  const content = service?.content[locale]
  if (!service || !content) notFound()
  setRequestLocale(locale)

  const t = await getTranslations("ServicePage")
  const tCaseStudy = await getTranslations("CaseStudy")
  const tHome = await getTranslations("Home")
  const tMeta = await getTranslations("Metadata")
  const tHeader = await getTranslations("Header")
  const tTestimonials = await getTranslations("Testimonials")

  const url = absoluteUrl(locale, serviceHref(service.slug))
  const projects = service.projects.map(getProject)
  const related = servicesIn(locale).filter((s) =>
    service.related.includes(s.slug)
  )
  const posts = service.posts.flatMap((s) => getPost(s) ?? [])

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            "@id": `${url}#service`,
            name: content.name,
            description: content.metaDescription,
            url,
            provider: { "@id": organizationId },
            areaServed,
          },
          breadcrumbs(locale, [
            { name: tMeta("home"), href: "/" },
            { name: tHeader("services"), href: "/services" },
            { name: content.name, href: serviceHref(service.slug) },
          ]),
        ]}
      />

      <section
        className={cn(
          container,
          "grid items-center gap-x-12 gap-y-6 pt-12 pb-10 sm:pt-16 lg:grid-cols-[1.1fr_1fr]"
        )}
      >
        <div className="flex flex-col items-start gap-6">
          <Link
            href="/services"
            className="text-[15px] text-muted-foreground transition-colors hover:text-foreground"
          >
            <span aria-hidden="true">←</span> {t("allServices")}
          </Link>
          <SplitText
            as="h1"
            text={content.title}
            trigger="mount"
            delay={80}
            className="text-[clamp(40px,5vw,68px)] leading-[1.03] font-bold tracking-[-0.035em]"
          />
          <p className="max-w-[34em] text-[19px] leading-[1.55] text-muted-foreground">
            {content.lead}
          </p>
          <Button
            nativeButton={false}
            size="pill-lg"
            render={<a href="#contact" data-cta="service_hero" />}
          >
            {t("cta")}
          </Button>
        </div>
        <Object3D
          object={service.object}
          desktopOnly
          className="h-[300px] sm:h-[400px] lg:h-[560px]"
          handleClassName="max-w-[80%]"
        >
          <ObjectStill name={service.object} priority />
        </Object3D>
      </section>

      <section className={cn(container, "flex flex-col gap-12 pt-20 pb-10")}>
        <SectionTitle>{content.includes.title}</SectionTitle>
        <ul
          className={cn(
            "grid gap-5 sm:grid-cols-2",
            content.includes.items.length % 3 === 0 && "lg:grid-cols-3"
          )}
        >
          {content.includes.items.map((item) => (
            <li
              key={item.title}
              className="flex flex-col gap-3 rounded-3xl border bg-card p-8"
            >
              <h3 className="text-[23px] leading-[1.2] font-semibold tracking-[-0.015em]">
                {item.title}
              </h3>
              <p className="text-base leading-[1.6] text-muted-foreground">
                {item.body}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {content.proof && (
        <section
          className={cn(container, "flex flex-col gap-12 pt-[100px] pb-10")}
        >
          <div className="flex max-w-[640px] flex-col gap-4">
            <SectionTitle>{content.proof.title}</SectionTitle>
            <p className="text-lg leading-[1.6] text-muted-foreground">
              {content.proof.body}
            </p>
          </div>
          {projects.length === 1 ? (
            <ProjectResult
              id={projects[0].slug}
              project={projects[0]}
              results={getCaseStudy(projects[0].slug)?.results}
              resultsLabel={tCaseStudy("results")}
              readCaseStudy={tHome("work.readCaseStudy")}
              locale={locale}
            />
          ) : (
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
              {projects.map((project) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  locale={locale}
                  readCaseStudy={tHome("work.readCaseStudy")}
                />
              ))}
            </div>
          )}
          {service.testimonial && (
            <figure className="flex max-w-[860px] flex-col gap-5 border-t pt-8">
              <blockquote className="font-heading text-[22px] leading-[1.4] font-medium tracking-[-0.015em] sm:text-2xl">
                {tTestimonials(`${service.testimonial}.quote`)}
              </blockquote>
              <figcaption className="text-[15px] text-muted-foreground">
                {tTestimonials(`${service.testimonial}.author`)}
              </figcaption>
            </figure>
          )}
        </section>
      )}

      <section
        className={cn(
          container,
          "grid gap-x-16 gap-y-8 pt-[100px] pb-10 lg:grid-cols-2"
        )}
      >
        <SectionTitle>{content.steps.title}</SectionTitle>
        <ol>
          {content.steps.items.map((step, i) => (
            <li
              key={step.title}
              className="grid grid-cols-[48px_1fr] gap-3 border-t border-input py-5 last:border-b"
            >
              <span
                aria-hidden="true"
                className="pt-1 font-mono text-[13px] text-highlight"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-[21px] font-semibold">{step.title}</h3>
                <p className="text-base leading-[1.55] text-muted-foreground">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        className={cn(container, "flex flex-col gap-12 pt-[100px] pb-10")}
      >
        <SectionTitle>{content.fit.title}</SectionTitle>
        <div className="grid gap-5 md:grid-cols-2">
          {(["yes", "no"] as const).map((key) => (
            <div
              key={key}
              className="flex flex-col gap-5 rounded-3xl border bg-card p-8"
            >
              <h3 className="text-[23px] font-semibold">{t(`fit.${key}`)}</h3>
              <ul className="flex flex-col gap-3.5 text-base leading-[1.55]">
                {content.fit[key].map((point) => (
                  <li key={point} className="flex items-baseline gap-3">
                    <TriangleIcon
                      filled={key === "yes"}
                      className="h-2.5 w-3"
                    />
                    <span className="text-foreground-soft">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <Faq title={t("faq")} items={content.faq} />

      <section
        className={cn(
          container,
          "grid gap-x-16 gap-y-12 pt-[100px] pb-10 lg:grid-cols-2"
        )}
      >
        <div className="flex flex-col gap-5">
          <h2 className="text-[28px] font-bold tracking-[-0.025em]">
            {t("related")}
          </h2>
          {related.map((item) => (
            <ArrowLink key={item.slug} href={serviceHref(item.slug)}>
              {item.content.name}
            </ArrowLink>
          ))}
        </div>
        <div className="flex flex-col gap-5">
          <h2 className="text-[28px] font-bold tracking-[-0.025em]">
            {t("posts")}
          </h2>
          {posts.map((post) => (
            <ArrowLink key={post.slug} href={postHref(post)}>
              {post.title[locale]}
            </ArrowLink>
          ))}
        </div>
      </section>

      <section
        id="contact"
        className={cn(
          container,
          "flex scroll-mt-20 flex-wrap gap-14 pt-[100px] pb-[120px]"
        )}
      >
        <div className="flex flex-[1_1_360px] flex-col gap-5">
          <SectionTitle>{content.cta.title}</SectionTitle>
          <p className="text-lg leading-[1.6] text-muted-foreground">
            {content.cta.body}
          </p>
        </div>
        <div className="min-w-0 flex-[999_1_520px]">
          <ContactForm defaultServices={service.formServices} />
        </div>
      </section>
    </>
  )
}
