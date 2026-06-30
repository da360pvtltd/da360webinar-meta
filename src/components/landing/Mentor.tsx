import mentorAsset from "@/assets/mentor-cropped.png.asset.json";

const mentorPortrait = mentorAsset.url;

const stats = [
  { value: "5Cr+", label: "Budget Spent" },
  { value: "80+", label: "Campaigns" },
  { value: "15,000+", label: "Leads Generated" },
  { value: "25+", label: "Platforms Leveraged" },
];

export function Mentor() {
  return (
    <section id="mentor" className="px-4 lg:px-8 mt-24">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">Meet your Mentor</h2>

        <div className="mt-10 grid lg:grid-cols-2 gap-10 items-stretch">
          <div className="rounded-3xl bg-secondary border border-border p-4 h-full">
            <div className="h-full min-h-[420px] rounded-2xl overflow-hidden bg-cream">
              <img
                src={mentorPortrait}
                alt="Sathiyaseelan S - your workshop mentor"
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="space-y-6 text-base sm:text-lg leading-relaxed text-foreground/85">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-primary">YOUR MENTOR</p>
              <h3 className="mt-2 text-2xl sm:text-3xl font-bold text-foreground">
                SATHIYASEELAN S
              </h3>
              <div className="mt-2 inline-flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold">
                  Performance Marketer
                </span>
              </div>
            </div>

            <p>
              Performance Marketing Specialist with proven expertise in driving sales, app installs, and lead generation across multiple industries. Over the past <strong className="text-foreground">three years</strong>, I've managed and optimized campaigns with monthly ad spends exceeding <strong className="text-foreground">₹5 crore</strong>, consistently maximizing ROAS.
            </p>
            <p>
              My core strength lies in <strong className="text-foreground">Google Ads</strong> and <strong className="text-foreground">Meta Ads</strong>, where I develop data-driven strategies, execute high-impact campaigns, and scale winning campaigns for sustainable growth.
            </p>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-xl font-bold text-foreground">Success in Figures</h4>
                <span className="text-xs font-semibold text-primary">Numbers Tell My Story</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
      </div>
    </section>
  );
}
