import mentorAsset from "@/assets/Abhishek_B.png";

const mentorPortrait = mentorAsset;

const stats = [
  { value: "10Cr+", label: "Budget Spent" },
  { value: "100+", label: "Campaigns" },
  { value: "15,000+", label: "Leads Generated" },
  { value: "5,000+", label: "Professionals Trained" },
];

export function Mentor() {
  return (
    <section id="mentor" className="px-4 lg:px-8 mt-24">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">Meet your Mentor</h2>

        <div className="mt-10 grid lg:grid-cols-2 gap-10 items-stretch">
  <div className="rounded-3xl bg-secondary border border-border relative overflow-hidden min-h-[320px]">
    <img
      src={mentorPortrait}
      alt="Abhishek B - your workshop mentor"
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover object-top"
    />
  </div>

  <div className="space-y-6 text-base sm:text-lg leading-relaxed text-foreground/85">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-primary">YOUR MENTOR</p>
              <h3 className="mt-2 text-2xl sm:text-3xl font-bold text-foreground">
                Abhishek B
              </h3>
              <div className="mt-2 inline-flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold">
                  Performance Marketing Specialist & Trainer
                </span>
              </div>
            </div>

            <p>
              A Performance Marketing Specialist and Trainer with 7+ years of 
              experience in driving leads and sales through Meta Ads. I’ve managed  
               <strong className="text-foreground"> 100+ campaigns</strong>, 
                and helped businesses generate  
               <strong className="text-foreground"> ₹10+ crore</strong>,
                in revenue across multiple industries.
            </p>
            <p>
              My expertise lies in building <strong className="text-foreground">data-driven Meta Ads strategies</strong>
                launching high-impact campaigns, and scaling winning ads for sustainable growth. Beyond managing campaigns,
                 I’ve trained <strong className="text-foreground">5,000+ professionals</strong>, 
               to master performance marketing and achieve real-world results.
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
