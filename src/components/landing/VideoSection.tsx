import { Play } from "lucide-react";
import mentorHero from "@/assets/mentor-hero.jpg";

export function VideoSection() {
  return (
    <section className="px-4 lg:px-8 mt-12">
      <div className="mx-auto max-w-5xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary border border-primary/20 px-3 py-1 text-xs font-semibold tracking-wider">
          WATCH INTRO
        </span>
        <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold">
          See what you'll learn in <span className="text-primary">3 hours</span>
        </h2>
        <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
          A quick walkthrough from your mentor on what this workshop covers and who it's for.
        </p>

        <div className="mt-8 relative aspect-video rounded-3xl overflow-hidden ring-1 ring-border shadow-2xl group">
          <img
            src={mentorHero}
            alt="Workshop intro video"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/70 via-dark-surface/10 to-transparent" />
          <button
            aria-label="Play intro video"
            className="absolute inset-0 m-auto h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-background/95 grid place-items-center shadow-glow group-hover:scale-110 transition-transform"
          >
            <Play className="h-9 w-9 text-primary fill-primary ml-1" />
          </button>
        </div>
      </div>
    </section>
  );
}
