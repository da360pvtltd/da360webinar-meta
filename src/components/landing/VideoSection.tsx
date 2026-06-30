import workshopIntro from "@/assets/workshop-intro.mp4.asset.json";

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

        <div className="mt-8 flex justify-center items-center">
          <div className="relative w-full max-w-5xl aspect-[16/9] rounded-3xl overflow-hidden ring-1 ring-border shadow-2xl bg-black">
            <video
              src={workshopIntro.url}
              controls
              playsInline
              preload="metadata"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
