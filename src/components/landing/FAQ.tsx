import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "Is this workshop beginner friendly?", a: "Yes — this workshop is designed for beginners, creators, freelancers, founders, and marketers who want to learn how Meta Ads actually work. You do not need prior ads experience to join." },
  { q: "What will I learn in this workshop?", a: "You'll learn how to set up your first Meta ad campaign from scratch, understand campaign objectives, target the right audience, create ad creatives, read basic ad metrics, and improve your chances of getting results without wasting budget." },
  { q: "Do I need a business, product, or brand to attend?", a: "No. You can join even if you're still exploring Meta Ads. The workshop will help you understand the system, and you can later apply it to your own business, freelance work, personal brand, or client projects." },
  { q: "What do I need for the workshop?", a: "Just bring a laptop, a stable internet connection, and a notebook or notes app. Basic familiarity with Facebook / Instagram is helpful, but not required. If you already have a Meta Ads account or business page, that's a bonus — but not mandatory." },
  { q: "Will you show how to run ads inside Meta Ads Manager?", a: "Yes. The workshop is focused on helping you understand how Meta Ads actually work in practice, including campaign structure, audience setup, creatives, and the logic behind launching your first campaign." },
  { q: "What if I'm not technical?", a: "That's completely fine. This workshop is built to be simple, practical, and beginner-friendly. You'll be guided through the process in a way that's easy to follow, even if you've never run an ad before." },
  { q: "Will you teach about AI tools?", a: "Yes. The workshop covers practical AI tools that help with ad copy, creative ideation, targeting research, and campaign planning — so you can work faster and smarter with Meta Ads." },
  { q: "What if I don't have a business suite?", a: "You don't need one. We show you how to set up Meta Business Suite and Meta Ads Manager step by step during the workshop. Just come with a Facebook or Instagram account and a laptop." },
];

export function FAQ() {
  return (
    <section id="faq" className="px-4 lg:px-8 mt-24">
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
