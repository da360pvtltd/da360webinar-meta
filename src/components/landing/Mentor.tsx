import mentorAsset from "@/assets/mentor.jpeg.asset.json";

const mentorPortrait = mentorAsset.url;

const stats = [
  { value: "10000+", label: "Learners mentored" },
  { value: "$5M", label: "Seed funding raised" },
  { value: "400%", label: "Year-on-year growth" },
  { value: "$27M", label: "Klook India revenue" },
  { value: "1M+", label: "Instagram following" },
  { value: "600K+", label: "LinkedIn following" },
];

export function Mentor() {
  return (
    <section id="mentor" className="px-4 lg:px-8 mt-24">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">Meet your Mentor</h2>

        <div className="mt-10 grid lg:grid-cols-2 gap-10 items-start">
          <div className="rounded-3xl bg-secondary border border-border p-4">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-cream">
              <img
                src={mentorPortrait}
                alt="Vaibhav Sisinty - your workshop mentor"
                loading="lazy"
                width={768}
                height={1024}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-5 text-base sm:text-lg leading-relaxed text-foreground/85">
            <p>
              Hey Folks, I'm <strong className="text-foreground">Vaibhav Sisinty</strong>, and I'm super excited to be your mentor for this workshop.
            </p>
            <p>
              I've helped <strong className="text-foreground">10000+</strong> learners master AI and LinkedIn through AIgnite—the platform I founded in 2021. Backed early by Sequoia (Peak XV) and Owl Ventures with <strong className="text-foreground">$5M</strong> in funding, we've since grown <strong className="text-foreground">400%</strong> year-on-year entirely on our own steam.
            </p>
            <p>
              Before this, I scaled Uber from hundreds to millions of daily trips across India and LATAM, then grew Klook's India & Middle East business to <strong className="text-foreground">$27M</strong> in just 12 months.
            </p>
            <p>
              Today, I've built a following of <strong className="text-foreground">1M+</strong> on Instagram and <strong className="text-foreground">600K+</strong> on LinkedIn, teaching modern professionals how to leverage AI for real outcomes.
            </p>

            <div className="grid grid-cols-3 gap-3 pt-4">
              {stats.map((s) => (
                <div key={s.label} className="rounded-xl bg-secondary/70 border border-border p-4 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-primary">{s.value}</div>
                  <div className="text-[11px] text-muted-foreground mt-1 leading-tight">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
