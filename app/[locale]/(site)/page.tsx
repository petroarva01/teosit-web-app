import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { hasLocale } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"

import petroPhoto from "@/assets/petro.jpg"
import { ContactForm } from "@/components/site/contact-form"
import { GodRays } from "@/components/site/light"
import { Magnetic } from "@/components/site/magnetic"
import { Parallax, Reveal, VelocityMarquee } from "@/components/site/motion"
import { Object3D } from "@/components/site/object-3d"
import { ObjectStill } from "@/components/site/object-still"
import { PhoneStill } from "@/components/site/phone-still"
import { ProcessSteps } from "@/components/site/process-steps"
import { ProjectResult } from "@/components/site/project-card"
import { ResultsNav } from "@/components/site/results-nav"
import {
  ArrowLink,
  container,
  Eyebrow,
  SectionHeading,
  SectionTitle,
  TriangleIcon,
} from "@/components/site/section"
import { ServiceStack } from "@/components/site/service-stack"
import { Button } from "@/components/ui/button"
import { getCaseStudy } from "@/data/case-studies"
import { featuredProjects, getProject } from "@/data/projects"
import { sectionHref } from "@/data/service-slugs"
import { site } from "@/data/site"
import { stack } from "@/data/stack"
import { Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { ogImage, pageMetadata } from "@/lib/seo"
import { cn } from "@/lib/utils"

const serviceKeys = ["mobile", "web", "ai", "outsourcing"] as const

const stepKeys = ["discovery", "design", "build", "ship"] as const

const founderPoints = ["direct", "ownership", "weekly", "fourth"] as const

const testimonialKeys = ["amplitude", "checkSolar"] as const

const heroTags = ["apps", "markets", "location"] as const

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: "Metadata" })
  return pageMetadata({
    locale,
    href: "/",
    title: t("title"),
    description: t("description"),
    image: ogImage.page(locale, "home"),
  })
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }
  setRequestLocale(locale)

  const t = await getTranslations("Home")
  const tTestimonials = await getTranslations("Testimonials")
  const tCaseStudy = await getTranslations("CaseStudy")

  const featured = featuredProjects.map(getProject)
  const amplitude = getProject("amplitude")
  const proofLinks = [
    ...amplitude.links.map((link) => ({
      name: amplitude.name,
      place: link.label,
      url: link.url[locale],
    })),
    ...getProject("check-solar").links.map((link) => ({
      name: "Check Solar",
      place: link.label,
      url: link.url[locale],
    })),
    ...getProject("myrv").links.map((link) => ({
      name: "My RV",
      place: link.label,
      url: link.url[locale],
    })),
  ]

  return (
    <>
      {/* Hero. Small screens: a plain column. Large screens: the headline's
          three parts sit around the phone */}
      <section className="relative isolate overflow-clip">
        <Parallax speed={-160} className="absolute inset-0 -top-24 -z-1">
          <GodRays />
        </Parallax>
        <div className="mx-auto flex w-full max-w-[1480px] flex-col px-4 pt-12 pb-14 sm:px-8 lg:relative lg:h-[clamp(620px,calc(100svh-86px),920px)] lg:p-0">
          <h1 className="text-[clamp(48px,14vw,104px)] leading-[0.95] font-bold tracking-[-0.035em] lg:contents">
            <span className="block animate-rise motion-reduce:animate-none lg:absolute lg:inset-x-0 lg:top-[3%] lg:text-center lg:text-[min(17vw,29svh,270px)] lg:leading-[0.86]">
              {t("hero.word")}
            </span>{" "}
            <span className="block animate-rise [animation-delay:100ms] motion-reduce:animate-none lg:absolute lg:top-[45%] lg:left-8 lg:z-2 lg:text-[clamp(48px,5.6vw,88px)]">
              {t("hero.left")}
            </span>{" "}
            <span className="block animate-rise text-brand pr-[0.06em] [animation-delay:180ms] motion-reduce:animate-none lg:absolute lg:top-[45%] lg:right-8 lg:z-2 lg:text-[clamp(48px,5.6vw,88px)]">
              {t("hero.right")}
            </span>
          </h1>

          <div className="mt-7 flex animate-rise flex-col items-start gap-6 [animation-delay:240ms] motion-reduce:animate-none lg:absolute lg:bottom-12 lg:left-8 lg:z-2 lg:mt-0 lg:max-w-[370px]">
            <p className="text-lg leading-[1.5] text-foreground-soft">
              {t("hero.lead")}
            </p>
            <Magnetic>
              <Button
                nativeButton={false}
                size="pill-lg"
                className="shadow-[0_10px_40px_-8px_rgb(168_85_247/0.65)]"
                render={<Link href="/contact" data-cta="hero" />}
              >
                {t("hero.primary")}
              </Button>
            </Magnetic>
          </div>

          <Object3D
            object="hero"
            className="mt-6 -mr-4 -ml-4 h-[560px] sm:-mr-8 sm:-ml-8 lg:absolute lg:inset-x-0 lg:-bottom-[11%] lg:z-1 lg:m-0 lg:h-[92%]"
          >
            <PhoneStill alt={t("hero.phoneAlt")} />
          </Object3D>

          <ul className="hidden font-mono text-[13px] text-muted-foreground lg:absolute lg:right-8 lg:bottom-12 lg:flex lg:flex-col lg:items-end lg:gap-2">
            {heroTags.map((key) => (
              <li key={key}>{t(`hero.tags.${key}`)}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Live products */}
      <section aria-label={t("proof.label")} className="border-y">
        <div
          className={cn(
            container,
            "flex flex-wrap items-center gap-x-10 gap-y-5 py-8"
          )}
        >
          <span className="font-mono text-[13px] text-muted-foreground">
            {t("proof.label")}
          </span>
          <ul className="flex flex-auto flex-wrap justify-between gap-x-8 gap-y-5">
            {proofLinks.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col"
                >
                  <span className="font-heading text-xl font-semibold transition-colors group-hover:text-highlight">
                    {link.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {link.place} <span aria-hidden="true">↗</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Stack marquee: speeds up and reverses with the scroll */}
      <section
        aria-label={t("stack.ariaLabel")}
        className="overflow-hidden border-b py-6 font-mono text-sm text-muted-foreground"
      >
        <VelocityMarquee
          speed={25 / stack.length}
          className="gap-9 pr-9 whitespace-nowrap"
        >
          {stack.map((item) => (
            <span key={item} className="flex items-center gap-9">
              {item}
              <TriangleIcon filled className="h-2 w-2.5 opacity-60" />
            </span>
          ))}
        </VelocityMarquee>
      </section>

      {/* 01 — Results */}
      <section
        id="work"
        className={cn(container, "flex flex-col gap-14 pt-[120px] pb-10")}
      >
        <SectionHeading
          eyebrow={t("work.eyebrow")}
          title={t("work.title")}
          action={<ArrowLink href="/work">{t("work.link")}</ArrowLink>}
        />
        <div className="grid gap-x-16 lg:grid-cols-[300px_1fr]">
          <ResultsNav
            label={t("work.listLabel")}
            items={featured.map((project) => ({
              id: project.slug,
              name: project.name,
              meta: project.heroMeta?.[locale],
            }))}
          />
          <div className="flex flex-col gap-20">
            {featured.map((project) => (
              <ProjectResult
                key={project.slug}
                id={project.slug}
                project={project}
                results={getCaseStudy(project.slug)?.results}
                resultsLabel={tCaseStudy("results")}
                readCaseStudy={t("work.readCaseStudy")}
                locale={locale}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 02 — Services */}
      <section
        id="services"
        className={cn(container, "flex flex-col gap-14 pt-[120px] pb-10")}
      >
        <SectionHeading
          eyebrow={t("services.eyebrow")}
          title={t("services.title")}
          action={<ArrowLink href="/services">{t("services.link")}</ArrowLink>}
        />
        <ServiceStack
          items={serviceKeys.map((key) => ({
            key,
            title: t(`services.items.${key}.title`),
            body: t(`services.items.${key}.body`),
            href: sectionHref(key, locale),
          }))}
        />
      </section>

      {/* 03 — How we work */}
      <ProcessSteps
        heading={
          <SectionHeading
            eyebrow={t("process.eyebrow")}
            title={t("process.title")}
          />
        }
        steps={stepKeys.map((key, i) => ({
          label: t("process.step", { number: i + 1 }),
          title: t(`process.steps.${key}.title`),
          body: t(`process.steps.${key}.body`),
        }))}
      />

      {/* 04 — Founder and what clients say */}
      <Reveal
        id="founder"
        className={cn(container, "flex flex-col gap-20 pt-[120px] pb-10")}
      >
        <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-[28px]">
            <Parallax speed={-60} scale={[1.18, 1.06]}>
              <Image
                src={petroPhoto}
                alt={t("founder.photoAlt")}
                sizes="(min-width: 1024px) 560px, 100vw"
                placeholder="blur"
                className="aspect-square w-full object-cover object-[center_30%]"
              />
            </Parallax>
          </div>
          <div className="flex flex-col gap-6">
            <Eyebrow>{t("founder.eyebrow")}</Eyebrow>
            <h2 className="text-[clamp(32px,3.8vw,50px)] leading-[1.06] font-bold tracking-[-0.03em]">
              {t("founder.title")}
            </h2>
            <p className="text-lg leading-[1.6] text-muted-foreground">
              {t("founder.body")}
            </p>
            <ul className="grid gap-x-6 gap-y-3.5 text-base sm:grid-cols-2">
              {founderPoints.map((key) => (
                <li key={key} className="flex items-baseline gap-2.5">
                  <TriangleIcon filled className="h-2.5 w-3" />
                  <span>{t(`founder.points.${key}`)}</span>
                </li>
              ))}
            </ul>
            <ArrowLink href="/about" className="self-start">
              {t("founder.link")}
            </ArrowLink>
          </div>
        </div>
        <div
          role="group"
          aria-label={t("testimonials.ariaLabel")}
          className="grid gap-x-16 gap-y-14 lg:grid-cols-2"
        >
          {testimonialKeys.map((key) => (
            <figure key={key} className="flex flex-col gap-6 border-t pt-8">
              <blockquote className="font-heading text-[22px] leading-[1.4] font-medium tracking-[-0.015em] sm:text-2xl">
                {tTestimonials(`${key}.quote`)}
              </blockquote>
              <figcaption className="mt-auto text-[15px] text-muted-foreground">
                {tTestimonials(`${key}.author`)}
              </figcaption>
            </figure>
          ))}
        </div>
      </Reveal>

      {/* Big outline marquee leading into the contact form */}
      <section aria-label={t("marquee")} className="overflow-hidden pt-[120px]">
        <VelocityMarquee speed={3} className="gap-10 pr-10">
          {[0, 1].map((n) => (
            <span
              key={n}
              aria-hidden={n === 1 || undefined}
              className="flex items-center gap-10 font-heading text-[clamp(56px,10vw,150px)] leading-none font-bold tracking-[-0.04em] whitespace-nowrap"
            >
              <span className="text-outline">{t("marquee")}</span>
              <TriangleIcon filled className="h-[0.4em] w-[0.47em]" />
              <span className="text-brand">{t("marquee")}</span>
              <TriangleIcon filled className="h-[0.4em] w-[0.47em]" />
            </span>
          ))}
        </VelocityMarquee>
      </section>

      {/* 05 — Contact */}
      <section
        id="contact"
        data-cta="home_contact"
        className={cn(
          container,
          "grid items-start gap-x-16 gap-y-10 pt-[120px] pb-[120px] lg:grid-cols-[5fr_7fr]"
        )}
      >
        <div className="flex flex-col gap-6 lg:sticky lg:top-28">
          <Eyebrow>{t("cta.eyebrow")}</Eyebrow>
          <SectionTitle>{t("cta.title")}</SectionTitle>
          <p className="text-lg leading-[1.6] text-muted-foreground">
            {t("cta.body")}
          </p>
          <div className="flex flex-col items-start gap-4 text-base font-semibold">
            <a
              href={site.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-highlight underline-offset-4 hover:underline"
            >
              {t("cta.button")} <span aria-hidden="true">↗</span>
            </a>
            <a
              href={`mailto:${site.email}`}
              className="text-highlight underline-offset-4 hover:underline"
            >
              {site.email}
            </a>
          </div>
          <Object3D
            object="logo"
            desktopOnly
            className="h-[280px] lg:h-[340px]"
          >
            <ObjectStill name="logo" />
          </Object3D>
        </div>
        <ContactForm />
      </section>
    </>
  )
}
