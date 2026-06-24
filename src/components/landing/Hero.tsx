import { Button } from "@/components/ui/button";
import { Clock, Calendar, Hourglass } from "lucide-react";
import { BookingForm } from "./BookingForm";
import { PriceTag } from "./PriceTag";

export function Hero() {
  return (
    <section className="px-4 lg:px-8 pt-6 lg:pt-10">
      <div className="mx-auto max-w-7xl relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-dark text-dark-surface-foreground shadow-glow">
        <div className="absolute inset-0 grid-pattern opacity-70 pointer-events-none" />
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-accent/20 blur-3xl pointer-events-none" />

        <div className="relative grid lg:grid-cols-2 gap-6 lg:gap-0 items-stretch">
          <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/15 text-primary-foreground border border-primary/30 px-3 py-1 text-xs font-medium">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              Live Workshop · Limited Seats
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.08] text-dark-surface-foreground">
              Get ready to create your first ads in <span className="text-accent">Meta</span>.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-dark-surface-foreground/75 max-w-lg leading-relaxed">
              Learn to run high-Performing Meta ads, reach the right audience, and grow their business all in one live workshop
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <Pill icon={<Hourglass className="h-4 w-4" />} label="3 HOURS" />
              <Pill icon={<Calendar className="h-4 w-4" />} label="STARTS 11TH JULY" />
              <Pill icon={<Clock className="h-4 w-4" />} label="10AM TO 1PM" />
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="hero" size="lg">Claim your spot →</Button>
                <PriceTag />
              </div>
              <p className="mt-2 text-xs text-dark-surface-foreground/60">
                ★★★★★ Rated 4.6/5 by 3,730+ learners
              </p>
            </div>
          </div>

          <div className="relative p-6 sm:p-8 lg:p-10 lg:border-l lg:border-white/10 flex items-center">
            <BookingForm />
          </div>
        </div>
      </div>
    </section>
  );
}

function Pill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-background/10 backdrop-blur-sm border border-white/15 px-3 py-1.5 text-xs font-semibold tracking-wider text-dark-surface-foreground">
      <span className="text-accent">{icon}</span>
      {label}
    </div>
  );
}
