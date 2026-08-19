const skills = [
  {
    title: "Launch your first Meta Ads campaign",
    description: "Learn to plan, set up and launch a high-performing campaign from scratch.",
    tags: ["Campaign Setup", "Ad Manager"],
  },
  {
    title: "Target the right audience",
    description: "Find, research and target the right audience that's most likely to buy.",
    tags: ["Audience Research", "Custom Audiences"],
  },
  {
    title: "Create high-converting ad creatives",
    description: "Design and write scroll-stopping ads that get clicks and drive results.",
    tags: ["Creative Strategy", "Ad Copy & Design"],
  },
  {
    title: "Track, optimize & scale for results",
    description: "Read ad data, optimize campaigns and scale winning ads profitably.",
    tags: ["Performance Tracking", "Scaling Strategy"],
  },
];

export function SkillStack() {
  return (
    <section className="px-4 lg:px-8 mt-20">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-center max-w-4xl mx-auto leading-tight">
          Walk out with the skillset of a Meta Ads expert,{" "}
          <span className="text-primary">not just another beginner.</span>
        </h2>

        <div className="mt-12 grid md:grid-cols-2 gap-5">
          {skills.map((s, i) => (
            <div
              key={s.title}
              className="rounded-2xl border border-border bg-secondary/40 p-7 lg:p-8 hover:bg-secondary/70 hover:border-primary/30 transition-all"
            >
              <p className="text-3xl font-bold text-primary">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-muted-foreground">{s.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {s.tags.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1.5 rounded-full border border-border text-sm text-foreground/80 bg-background/40"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
