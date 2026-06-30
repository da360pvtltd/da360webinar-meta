import { CheckSquare } from "lucide-react";

const resources = [
  {
    title: "Meta Ads Checklist",
    description: "A step-by-step launch checklist for your first campaign.",
  },
  {
    title: "Optimization Checklist Template",
    description: "Weekly checks to lower your CPL and scale winning campaigns.",
  },
  {
    title: "Reporting Template",
    description: "A ready-made reporting sheet for tracking ad performance like a pro.",
  },
  {
    title: "Creative Prompt Pack",
    description: "Proven AI prompts for creating scroll-stopping ad copy and creatives.",
  },
  {
    title: "Meta Ads Blueprint",
    description: "The exact framework practitioners use to manage real advertising budgets.",
  },
  {
    title: "AI Tools Cheatsheet",
    description: "The exact ChatGPT, Canva & Meta AI tools to build campaigns faster",
  },
];

export function BonusResources() {
  return (
    <section className="px-4 lg:px-8 py-12 lg:py-16 bg-cream text-foreground">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            You Get All Of This For <span className="text-primary">FREE</span> 👇
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground">
            Yes, the proven toolkit practitioners use to run profitable Meta ads, at absolutely no extra cost.
          </p>
          <h3 className="mt-6 text-lg sm:text-xl font-bold">
            Bonus Resources Included With Your Seat
          </h3>
        </div>

        <ul className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map((r) => (
            <li
              key={r.title}
              className="flex items-start gap-3 rounded-2xl bg-background border border-border px-4 py-4 shadow-sm"
            >
              <span className="shrink-0 grid place-items-center h-7 w-7 rounded-md bg-foreground text-background">
                <CheckSquare className="h-4 w-4" />
              </span>
              <p className="text-sm leading-snug whitespace-pre-wrap">
                <span className="font-semibold">{r.title}</span>
                {["Meta Ads Checklist", "Creative Prompt Pack"].includes(r.title) ? "\n" : "\u00a0\n"}
                {r.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

