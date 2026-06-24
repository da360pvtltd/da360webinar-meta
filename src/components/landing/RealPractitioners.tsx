export function RealPractitioners() {
  const bars = [
    { height: "h-8", color: "bg-ruby-darker/40", delay: "0s" },
    { height: "h-16", color: "bg-ruby-dark/60", delay: "0.1s" },
    { height: "h-24", color: "bg-ruby", delay: "0.2s" },
    { height: "h-12", color: "bg-ruby-mid/80", delay: "0.3s" },
    { height: "h-20", color: "bg-primary", delay: "0.4s" },
    { height: "h-14", color: "bg-ruby-dark/60", delay: "0.5s" },
    { height: "h-10", color: "bg-ruby-darker/40", delay: "0.6s" },
  ];

  return (
    <section className="px-4 lg:px-8 mt-16">
      <div className="mx-auto max-w-7xl">
        <div className="group relative overflow-hidden rounded-3xl border border-border/10 bg-dark-surface shadow-2xl">
          {/* Background glow effects */}
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-primary/10 blur-[100px]" />
          <div className="absolute -left-20 -bottom-20 h-80 w-80 rounded-full bg-ruby-darker/10 blur-[100px]" />

          <div className="relative flex flex-col items-stretch md:flex-row min-h-[280px]">
            {/* Content side */}
            <div className="flex flex-1 flex-col justify-center border-b border-white/5 p-8 md:border-b-0 md:border-r md:p-12">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 shadow-[0_0_15px_rgba(var(--color-primary),0.2)]">
                  <svg
                    className="h-5 w-5 text-primary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.5"
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  Industry Standard
                </span>
              </div>

              <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-dark-surface-foreground md:text-4xl">
                Learn Ads from{" "}
                <span className="bg-gradient-to-r from-primary to-ruby-dark bg-clip-text text-transparent">
                  Practitioners Spending Real Budgets
                </span>
                , not Course Sellers
              </h2>
            </div>

            {/* Visual / waveform side */}
            <div className="relative flex w-full items-center justify-center overflow-hidden bg-black/40 p-8 md:w-1/3">
              {/* Decorative ruby grid */}
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: "radial-gradient(var(--color-primary) 0.5px, transparent 0.5px)",
                  backgroundSize: "20px 20px",
                }}
              />

              <div className="relative flex h-24 items-end gap-1.5">
                {bars.map((bar, i) => (
                  <div
                    key={i}
                    className={`w-2 rounded-full ${bar.height} ${bar.color} animate-pulse`}
                    style={{ animationDelay: bar.delay }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Bottom accent line */}
          <div className="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
        </div>
      </div>
    </section>
  );
}
