import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "Will this be live or pre-recorded?", a: "It's a fully live, interactive workshop. You'll be able to ask questions, get feedback, and build alongside the mentor in real time." },
  { q: "Do I need any prior AI experience?", a: "Not at all. We start from the absolute basics and ramp up to advanced workflows—designed for complete beginners and seasoned professionals alike." },
  { q: "What if I miss the live session?", a: "All registered participants get access to the full recording, slides, and resource bundle within 24 hours." },
  { q: "Is there a certificate?", a: "Yes—you'll receive a shareable completion certificate that you can add to your LinkedIn profile and resume." },
  { q: "What tools and software will I need?", a: "Just a laptop with a browser. We'll show you exactly which free and paid tools to use, with no software installation required." },
  { q: "Is there a refund policy?", a: "Yes. If you attend the live session and don't find it valuable, write to us within 7 days for a full refund—no questions asked." },
];

export function FAQ() {
  return (
    <section className="px-4 lg:px-8 mt-24">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-bold tracking-[0.2em] text-primary">MORE QUESTIONS?</p>
        <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold">Frequently Asked Questions</h2>

        <Accordion type="single" collapsible className="mt-10">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-border">
              <AccordionTrigger className="text-left text-lg font-semibold hover:no-underline py-6">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-foreground/75 text-base pb-6">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
