import { Button } from "@/components/ui/button";
import { Clock, Calendar, Hourglass, Play } from "lucide-react";
import mentorHero from "@/assets/mentor-hero.jpg";

export function Hero() {
  return (
    <section className="px-4 lg:px-8 pt-6 lg:pt-10">
      <div className="mx-auto max-w-7xl relative overflow-hidden rounded-3xl bg-gradient-dark text-dark-surface-foreground p-6 sm:p-10 lg:p-14">
        <div className="absolute inset-0 grid-pattern opacity-70 pointer-events-none" />
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-accent/20 blur-3xl pointer-events-none" />

        <div className="relative grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/15 text-primary-foreground border border-primary/30 px-3 py-1 text-xs font-medium">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              Live Workshop · Limited Seats
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] text-dark-surface-foreground">
              Master ChatGPT & <span className="text-accent">15+ AI Tools</span> in Just 3 Hours
            </h1>
            <p className="mt-5 text-base sm:text-lg text-dark-surface-foreground/75 max-w-xl leading-relaxed">
              Join 10M+ professionals who've transformed their productivity, automated tedious work,
              and future-proofed their careers—all in one live workshop.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Pill icon={<Hourglass className="h-4 w-4" />} label="3 HOURS" />
              <Pill icon={<Calendar className="h-4 w-4" />} label="STARTS 23RD JUN" />
              <Pill icon={<Clock className="h-4 w-4" />} label="7PM TO 10PM" />
            </div>

            <div className="mt-8">
              <Button variant="hero" size="xl">Claim your spot →</Button>
              <p className="mt-3 text-xs text-dark-surface-foreground/60">
                ★★★★★ Rated 4.6/5 by 3,730+ learners
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] sm:aspect-[5/5] rounded-2xl overflow-hidden ring-1 ring-white/10 shadow-2xl">
              <img
                src={mentorHero}
                alt="Workshop mentor"
                className="absolute inset-0 h-full w-full object-cover"
                width={896}
                height={896}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/60 via-transparent to-transparent" />
              <button
                aria-label="Play intro"
                className="absolute inset-0 m-auto h-20 w-20 rounded-full bg-background/95 grid place-items-center shadow-glow hover:scale-110 transition-transform"
              >
                <Play className="h-8 w-8 text-primary fill-primary ml-1" />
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
    <div className="inline-flex items-center gap-2 rounded-full bg-background/10 backdrop-blur-sm border border-white/15 px-4 py-2 text-xs font-semibold tracking-wider text-dark-surface-foreground">
      <span className="text-accent">{icon}</span>
      {label}
    </div>
  );
}
