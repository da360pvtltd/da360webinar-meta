const steps = [
  { step: "STEP 1", title: "Register and attend\u00a0" },
  { step: "STEP 2", title: "Dive into hands-on, practical learning" },
  { step: "STEP 3", title: "Walk away with real, actionable value" },
];

export function WorkshopWorth() {
  return (
    <section className="px-4 lg:px-8 mt-20">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
          A Workshop Worth Your Time. Guaranteed
        </h2>
        <p className="mt-3 text-muted-foreground text-base sm:text-lg">
          No strings attached — just pure learning
        </p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {steps.map((s) => (
            <div
              key={s.step}
              className="rounded-2xl border border-border bg-secondary/60 p-6 flex items-center gap-3"
            >
              <p className="text-xs font-bold tracking-[0.2em] text-muted-foreground">{s.step}</p>
              <p className="text-base font-semibold text-foreground">{s.title}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
