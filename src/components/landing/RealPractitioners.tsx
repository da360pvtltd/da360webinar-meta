import { TrendingUp, Facebook, Linkedin, Youtube, Search } from "lucide-react";

const platforms = [
  {
    name: "Google Ads",
    metric: "ROAS 4.8x",
    icon: Search,
    iconBg: "bg-blue-500",
  },
  {
    name: "Meta Ads",
    metric: "CTR 3.2%",
    icon: Facebook,
    iconBg: "bg-[#1877F2]",
  },
  {
    name: "LinkedIn Ads",
    metric: "CPL ₹420",
    icon: Linkedin,
    iconBg: "bg-[#0A66C2]",
  },
  {
    name: "YouTube Ads",
    metric: "CPV ₹0.85",
    icon: Youtube,
    iconBg: "bg-[#FF0000]",
  },
];

export function RealPractitioners() {
  const duration = 16; // seconds, must match keyframe
  const stagger = duration / platforms.length;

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
                  <TrendingUp className="h-5 w-5 text-primary" strokeWidth={2.5} />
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

            {/* Card stack side */}
            <div className="relative flex w-full items-center justify-center overflow-hidden bg-black/40 p-8 md:w-2/5">
              {/* Decorative ruby grid */}
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: "radial-gradient(var(--color-primary) 0.5px, transparent 0.5px)",
                  backgroundSize: "20px 20px",
                }}
              />

              <div className="relative h-32 w-full max-w-[280px]" style={{ perspective: 2000, transformStyle: "preserve-3d" }}>
                {platforms.map((p, i) => {
                  const Icon = p.icon;
                  // Negative delay so cards start already staggered around the cycle
                  const delay = -(i * stagger);
                  return (
                    <div
                      key={p.name}
                      className="animate-card-stack absolute inset-x-0 bottom-0 flex items-center gap-3 rounded-xl border border-white/10 bg-white/95 px-4 py-3 shadow-2xl"
                      style={{ animationDelay: `${delay}s`, willChange: "transform, opacity", transformStyle: "preserve-3d" }}
                    >
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${p.iconBg}`}>
                        <Icon className="h-5 w-5 text-white" strokeWidth={2.5} fill="currentColor" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-medium text-neutral-500">{p.name}</p>
                        <p className="truncate text-sm font-bold text-neutral-900">{p.metric}</p>
                      </div>
                    </div>
                  );
                })}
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
