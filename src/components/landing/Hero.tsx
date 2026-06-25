import { Button } from "@/components/ui/button";
import { Clock, Calendar, Hourglass, MapPin } from "lucide-react";
import { BookingForm } from "./BookingForm";
import { PriceTag } from "./PriceTag";

export function Hero() {
  return (
    <section id="book" className="px-4 lg:px-10 py-4 lg:py-6 min-h-[calc(100vh-64px)] md:min-h-[calc(100vh-80px)] flex items-center">
      <div className="mx-auto max-w-7xl w-full relative overflow-hidden rounded-3xl bg-gradient-dark text-dark-surface-foreground p-5 sm:p-6 lg:p-8">
        <div className="absolute inset-0 grid-pattern opacity-70 pointer-events-none" />
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-accent/20 blur-3xl pointer-events-none" />

        <div className="relative grid lg:grid-cols-[1.35fr_1fr] gap-6 lg:gap-10 items-center">
          <div className="flex flex-col justify-center h-full">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/15 text-primary-foreground border border-primary/30 px-2.5 py-0.5 text-[11px] font-medium w-fit">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Live Workshop · Limited Seats
            </span>

            <div className="mt-5 space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.05] tracking-tight text-dark-surface-foreground">
                Get ready to create your first ads in <span className="text-accent">Meta.</span>
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-dark-surface-foreground/75 leading-relaxed">
                Learn to run high-performing Meta ads, reach the right audience, and grow your business all in one live workshop.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Pill icon={<Hourglass className="h-3 w-3" />} label="3 HOURS" />
              <Pill icon={<Calendar className="h-3 w-3" />} label="STARTS 11TH JULY" />
              <Pill icon={<Clock className="h-3 w-3" />} label="10AM TO 1PM" />
              <Pill icon={<MapPin className="h-3 w-3" />} label="OFFLINE WORKSHOP" />
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="hero" size="default">Claim your spot →</Button>
                <PriceTag />
              </div>
              <p className="mt-2 text-[11px] text-white">
                ★★★★★ Rated 4.6/5 by 3,730+ learners
              </p>
            </div>
          </div>

          <div className="relative flex items-center justify-center lg:justify-end">
            <div className="w-full max-w-[420px]">
              <BookingForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-background/10 backdrop-blur-sm border border-white/15 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-dark-surface-foreground">
      <span className="text-accent">{icon}</span>
      {label}
    </div>
  );
}
