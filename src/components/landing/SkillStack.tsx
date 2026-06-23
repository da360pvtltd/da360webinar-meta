import { Check } from "lucide-react";

const skills = [
  "Prompt engineering frameworks that actually work in production",
  "Building no-code AI workflows to automate repetitive tasks",
  "Using AI for research, summarization, and decision-making",
  "Creating long-form content, scripts, and social posts in minutes",
  "Designing professional decks, docs, and spreadsheets with AI",
  "Spinning up websites, landing pages, and tools without code",
];

export function SkillStack() {
  return (
    <section className="px-4 lg:px-8 mt-20">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-bold tracking-[0.2em] text-primary">SKILL STACK</p>
        <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold max-w-3xl">
          Walk away with a complete AI toolkit
        </h2>

        <div className="mt-10 grid md:grid-cols-2 gap-x-10 gap-y-4">
          {skills.map((s) => (
            <div key={s} className="flex items-start gap-3 py-3 border-b border-border/60">
              <span className="mt-0.5 h-6 w-6 shrink-0 rounded-full bg-primary text-primary-foreground grid place-items-center">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              <p className="text-foreground/85">{s}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
