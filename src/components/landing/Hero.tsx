import { Button } from "@/components/ui/button";
import { Clock, Calendar, Hourglass, MapPin } from "lucide-react";
import { BookingForm } from "./BookingForm";
import { PriceTag } from "./PriceTag";

export function Hero() {
  return (
    <section id="book" className="px-4 lg:px-8 py-4 lg:py-5 min-h-[calc(100vh-64px)] md:min-h-[calc(100vh-80px)] flex items-center">
      <div className="mx-auto max-w-7xl w-full relative overflow-hidden rounded-3xl bg-gradient-dark text-dark-surface-foreground p-5 sm:p-6 lg:p-8">
        <div className="absolute inset-0 grid-pattern opacity-70 pointer-events-none" />
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-accent/20 blur-3xl pointer-events-none" />

        <div className="relative grid lg:grid-cols-2 gap-6 lg:gap-8 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/15 text-primary-foreground border border-primary/30 px-3 py-1 text-xs font-medium">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              Live Workshop · Limited Seats
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.05] text-dark-surface-foreground">
              Get ready to create your first ads in <span className="text-accent">Meta</span>.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-dark-surface-foreground/75 max-w-xl leading-relaxed">
              Learn to run high-performing Meta ads, reach the right audience, and grow your business all in one live workshop.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Pill icon={<Hourglass className="h-3.5 w-3.5" />} label="3 HOURS" />
              <Pill icon={<Calendar className="h-3.5 w-3.5" />} label="STARTS 11TH JULY" />
              <Pill icon={<Clock className="h-3.5 w-3.5" />} label="10AM TO 1PM" />
              <Pill icon={<MapPin className="h-3.5 w-3.5" />} label="OFFLINE WORKSHOP" />
            </div>

            <div className="mt-5">
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="hero" size="lg">Claim your spot →</Button>
                <PriceTag />
              </div>
              <p className="mt-2 text-xs text-white">
                ★★★★★ Rated 4.6/5 by 3,730+ learners
              </p>
            </div>
          </div>

          <div className="relative">
            <BookingForm />
          </div>
        </div>
      </div>
    </section>
  );
}

function Pill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-background/10 backdrop-blur-sm border border-white/15 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-dark-surface-foreground">
      <span className="text-accent">{icon}</span>
      {label}
    </div>
  );
}
