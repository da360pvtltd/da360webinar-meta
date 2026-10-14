import { useEffect, useRef } from "react";
import workshopIntro from "@/assets/AbhishekSeminarVideo_new.mp4";

export function VideoSection() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      {
        threshold: 0.6, // Play when ~60% visible
      }
    );

    observer.observe(video);

    return () => observer.disconnect();
  }, []);

  return (
    <section className="px-4 lg:px-8 mt-12">
      <div className="mx-auto max-w-5xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary border border-primary/20 px-3 py-1 text-xs font-semibold tracking-wider">
          WATCH INTRO
        </span>

        <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold">
          See what you'll learn in{" "}
          <span className="text-primary">3 hours</span>
        </h2>

        <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
          A quick walkthrough from your mentor on what this workshop covers and
          who it's for.
        </p>

        <div className="mt-8 flex justify-center">
          <div className="relative w-full max-w-5xl aspect-[16/10] overflow-hidden rounded-3xl ring-1 ring-border shadow-2xl bg-black">
            <video
              ref={videoRef}
              src={workshopIntro}
              controls
              playsInline
              preload="metadata"
              muted
              className="absolute inset-0 w-full h-full object-cover object-[center_85%]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}