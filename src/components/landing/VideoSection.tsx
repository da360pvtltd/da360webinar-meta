import { useEffect, useRef } from "react";
import workshopIntro from "@/assets/mentor.mp4";

const MENTOR_VIDEO_START_SECONDS = 9;

export function VideoSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasAppliedStartOffsetRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    const applyStartOffset = () => {
      if (hasAppliedStartOffsetRef.current) return;
      if (video.readyState < 1) return;
      if (Number.isFinite(video.duration) && video.duration <= MENTOR_VIDEO_START_SECONDS) {
        hasAppliedStartOffsetRef.current = true;
        return;
      }
      if (video.currentTime < MENTOR_VIDEO_START_SECONDS) {
        video.currentTime = MENTOR_VIDEO_START_SECONDS;
      }
      hasAppliedStartOffsetRef.current = true;
    };

    const handleEnded = () => {
      hasAppliedStartOffsetRef.current = false;
    };

    applyStartOffset();
    video.addEventListener("loadedmetadata", applyStartOffset);
    video.addEventListener("play", applyStartOffset);
    video.addEventListener("ended", handleEnded);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          applyStartOffset();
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

    return () => {
      observer.disconnect();
      video.removeEventListener("loadedmetadata", applyStartOffset);
      video.removeEventListener("play", applyStartOffset);
      video.removeEventListener("ended", handleEnded);
    };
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
              src={`${workshopIntro}#t=${MENTOR_VIDEO_START_SECONDS}`}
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