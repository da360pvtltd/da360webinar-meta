import { useRef } from "react";
import testimonialOne from "@/assets/testimonial-1.mp4";
import testimonialTwo from "@/assets/testimonial-2.mp4";
import testimonialThree from "@/assets/testimonial-3.mp4";

const videoTestimonials = [
  { src: testimonialOne, label: "Learner testimonial 1" },
  { src: testimonialTwo, label: "Learner testimonial 2" },
  { src: testimonialThree, label: "Learner testimonial 3" },
];

export function VideoTestimonial() {
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  const handlePlay = (activeIndex: number) => {
    videoRefs.current.forEach((video, index) => {
      if (video && index !== activeIndex) video.pause();
    });
  };

  return (
    <section className="mt-12 px-4 lg:px-8" aria-labelledby="video-testimonials-heading">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="inline-flex rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wider text-primary">
            REAL LEARNER STORIES
          </span>
          <h2
            id="video-testimonials-heading"
            className="mt-4 text-3xl font-bold sm:text-4xl lg:text-5xl"
          >
            Hear It From Our <span className="text-primary">Learners</span>
          </h2>
          <p className="mt-3 text-muted-foreground">
            See how learners turned the workshop into practical skills, better
            campaigns, and real results.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {videoTestimonials.map((testimonial, index) => (
            <article
              key={testimonial.label}
              className="overflow-hidden rounded-3xl border border-border bg-secondary shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="aspect-[4/5] bg-black">
                <video
                  ref={(video) => {
                    videoRefs.current[index] = video;
                  }}
                  src={testimonial.src}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={testimonial.label}
                  onPlay={() => handlePlay(index)}
                  className="h-full w-full object-cover"
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
