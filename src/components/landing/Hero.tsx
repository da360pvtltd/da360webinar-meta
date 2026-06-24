import { Button } from "@/components/ui/button";
import { Clock, Calendar, Hourglass, Play } from "lucide-react";
import mentorHero from "@/assets/mentor-hero.jpg";
import { PriceTag } from "./PriceTag";

export function Hero() {
  return (
    <section className="px-4 lg:px-8 pt-6 lg:pt-10">
      <div className="mx-auto max-w-7xl relative overflow-hidden rounded-[2.5rem] bg-gradient-hero text-hero-surface-foreground p-8 sm:p-12 lg:p-16 shadow-soft">
        <div className="absolute inset-0 grid-pattern opacity-60 pointer-events-none" />
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-hero-cta/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-hero-surface-foreground/5 blur-3xl pointer-events-none" />

        <div className="relative grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-hero-cta/15 text-hero-surface-foreground border border-hero-cta/30 px-3 py-1 text-xs font-medium">
              <span className="h-2 w-2 rounded-full bg-hero-cta animate-pulse" />
              Live Workshop · Limited Seats
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] text-hero-surface-foreground">
              Get ready to create your first ads in <span className="text-hero-cta">Meta</span>.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-hero-surface-foreground/80 max-w-xl leading-relaxed">
              Learn to run high-Performing Meta ads, reach the right audience, and grow their business all in one live workshop
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Pill icon={<Hourglass className="h-4 w-4" />} label="3 HOURS" />
              <Pill icon={<Calendar className="h-4 w-4" />} label="STARTS 11TH JULY" />
              <Pill icon={<Clock className="h-4 w-4" />} label="10AM TO 1PM" />
            </div>

            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="default"
                  size="xl"
                  className="bg-hero-cta text-hero-cta-foreground hover:bg-hero-cta/90 shadow-[0_8px_30px_-8px_oklch(0.65_0.18_145/0.5)] font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Claim your spot →
                </Button>
                <PriceTag variant="light" />
              </div>
              <p className="mt-3 text-xs text-hero-surface-foreground/60">
                ★★★★★ Rated 4.6/5 by 3,730+ learners
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/3] rounded-[2rem] overflow-hidden bg-hero-surface-foreground/10 ring-1 ring-hero-surface-foreground/10 shadow-2xl">
              <img
                src={mentorHero}
                alt="Workshop mentor preview"
                loading="eager"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-hero-surface/60 via-hero-surface/10 to-transparent" />
              <button
                aria-label="Play intro video"
                className="absolute inset-0 m-auto h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-hero-surface-foreground/95 grid place-items-center shadow-[0_8px_30px_-8px_oklch(0.97_0.01_80/0.4)] hover:scale-110 transition-transform"
              >
                <Play className="h-7 w-7 sm:h-8 sm:w-8 text-hero-surface fill-hero-surface ml-1" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-xl bg-hero-surface-foreground border border-hero-surface-foreground/10 px-4 py-2.5 text-xs font-semibold tracking-wider text-hero-surface">
      <span className="text-hero-surface/70">{icon}</span>
      {label}
    </div>
  );
}
