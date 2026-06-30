import { CheckSquare } from "lucide-react";

const resources = [
  "Meta Ads Checklist a step-by-step launch checklist for your first campaign",
  "Optimisation Checklist Template weekly checks to lower CPL and scale winners",
  "Reporting Template\u00a0 a ready-made sheet to report ad performance like a pro",
  "Creative Prompt Pack proven AI prompts for scroll-stopping ad copy & creatives",
  "Meta Ads Blueprint\u00a0 the exact framework practitioners use to spend real budgets",
  "AI Tools Cheatsheet the exact ChatGPT, Canva & Meta AI tools to build campaigns faster",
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
              key={r}
              className="flex items-start gap-3 rounded-2xl bg-background border border-border px-4 py-4 shadow-sm"
            >
              <span className="shrink-0 grid place-items-center h-7 w-7 rounded-md bg-foreground text-background">
                <CheckSquare className="h-4 w-4" />
              </span>
              <p className="text-sm leading-snug">{r}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
