import { BookOpen } from "lucide-react";

export function BonusCard() {
  return (
    <section className="px-4 lg:px-8 mt-8">
      <div className="mx-auto max-w-5xl">
        <div className="relative rounded-3xl bg-cream text-foreground border border-primary/20 p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5 sm:gap-6 shadow-soft">
          <div className="flex items-center gap-5 flex-1 w-full">
            <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/30 grid place-items-center">
              <BookOpen className="h-8 w-8 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-primary/40 text-primary px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
                  Free for Attendees
                </span>
                <span className="text-xs text-muted-foreground line-through">Worth ₹1999</span>
              </div>
              <h3 className="mt-1.5 text-lg sm:text-xl font-bold">Career Digital Playbook</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">Hand-delivered to you at the workshop.&nbsp;{"\n\n\n"}</p>
            </div>
          </div>
          <a
            href="#book"
            className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 text-sm font-semibold shadow-glow transition"
          >
            Book Your Seat Now →
          </a>
        </div>
      </div>
    </section>
  );
}
