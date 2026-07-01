import { CheckCircle2 } from "lucide-react";
import { BookingForm } from "./BookingForm";

const benefits = [
  "Run high-performing Meta Ads from day one",
  "Set up Meta Business Suite & Ads Manager step by step",
  "Target the right audience and lower your cost per lead",
  "Write scroll-stopping ad copy with AI tools",
  "Read analytics and scale winning campaigns",
  "Avoid the costly mistakes most beginners make",
  "Get the Career Growth Playbook (Worth ₹1999) - Free",
  "Lifetime access to workshop community",
];

export function MentorBooking() {
  return (
    <section id="reserve" className="px-3 sm:px-4 lg:px-8 py-12 lg:py-16">
      <div className="mx-auto max-w-7xl relative overflow-hidden rounded-3xl bg-gradient-dark text-dark-surface-foreground p-4 sm:p-10 lg:p-14">
        <div className="absolute inset-0 grid-pattern opacity-70 pointer-events-none" />
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-accent/20 blur-3xl pointer-events-none" />

        <div className="relative grid lg:grid-cols-2 gap-10 items-stretch">
          <div className="flex flex-col justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 text-primary-foreground border border-primary/30 px-2 py-0.5 text-[10px] font-medium w-fit">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              What You'll Walk Away With
            </span>
            <h2 className="mt-5 text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.1] text-dark-surface-foreground">
              Everything you need to launch your first <span className="text-accent">Meta Ad</span>.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-dark-surface-foreground/75 max-w-xl leading-relaxed">
              A hands-on, 3-hour workshop that takes you from zero to running profitable Meta Ad campaigns - no prior experience needed.
            </p>

            <ul className="mt-7 grid sm:grid-cols-2 gap-3">
              {benefits.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-2.5 rounded-xl bg-background/10 backdrop-blur-sm border border-white/15 px-3.5 py-3 text-sm text-dark-surface-foreground"
                >
                  <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative h-full flex w-full">
            <BookingForm className="h-full flex flex-col" />
          </div>
        </div>
      </div>
    </section>
  );
}
