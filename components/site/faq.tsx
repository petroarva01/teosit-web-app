import { JsonLd } from "@/components/site/json-ld"
import { container, SectionTitle } from "@/components/site/section"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { cn } from "@/lib/utils"

/** Questions and answers, with the same text as structured data. */
function Faq({
  title,
  items,
}: {
  title: string
  items: { q: string; a: string }[]
}) {
  return (
    <section
      className={cn(
        container,
        "grid gap-x-16 gap-y-8 pt-[100px] pb-10 lg:grid-cols-2"
      )}
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />
      <SectionTitle>{title}</SectionTitle>
      <Accordion>
        {items.map(({ q, a }) => (
          <AccordionItem
            key={q}
            value={q}
            className="border-t border-input last:border-b"
          >
            <AccordionTrigger className="rounded-none py-[22px] text-[19px] font-semibold hover:no-underline **:data-[slot=accordion-trigger-icon]:size-5 **:data-[slot=accordion-trigger-icon]:text-foreground">
              {q}
            </AccordionTrigger>
            <AccordionContent className="pb-[22px] text-base leading-[1.6] text-muted-foreground">
              {a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}

export { Faq }
