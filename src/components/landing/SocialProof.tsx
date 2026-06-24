const companies = ["Google", "Spotify", "Tinder", "Salesforce", "Alta", "Trainline", "Uber", "Klook", "Adobe", "Meta"];

export function SocialProof() {
  return (
    <section className="px-4 lg:px-8 mt-12">
      <div className="mx-auto max-w-7xl grid lg:grid-cols-[1fr_360px] gap-5">
        <div className="rounded-3xl bg-secondary/70 border border-border p-8 lg:p-10 overflow-hidden">
          <h2 className="text-3xl sm:text-4xl font-bold">10000+ Learners</h2>
          <p className="mt-2 text-muted-foreground">have reaped benefits from our programs</p>

          <div className="mt-8 relative">
            <div className="flex gap-4 overflow-hidden mask-fade">
              <div className="flex gap-4 animate-marquee">
                {[...companies, ...companies].map((c, i) => (
                  <LearnerCard key={i} company={c} idx={i} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-background border border-border p-6 flex flex-col justify-center items-center text-center shadow-soft">
          <div className="h-14 w-14 rounded-full bg-gradient-to-br from-primary to-accent grid place-items-center text-primary-foreground font-bold text-xl">
            G
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Google Reviews</p>
          <p className="mt-1 text-2xl font-bold">Rated 4.6/5</p>
          <p className="text-sm text-muted-foreground">(3,730 reviews)</p>
          <div className="mt-3 text-accent text-lg tracking-wider">★★★★★</div>
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee { animation: marquee 30s linear infinite; }
        .mask-fade { mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
      `}</style>
    </section>
  );
}

function LearnerCard({ company, idx }: { company: string; idx: number }) {
  const hues = [25, 60, 12, 35, 50];
  return (
    <div className="shrink-0 w-32 h-44 rounded-2xl overflow-hidden relative bg-gradient-to-br from-foreground/80 to-foreground/60 ring-1 ring-border">
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, oklch(0.5 0.15 ${hues[idx % hues.length]}), oklch(0.3 0.1 ${hues[idx % hues.length]}))`,
        }}
      />
      <div className="absolute top-2 left-2 right-2 bg-background/90 backdrop-blur px-2 py-1 rounded-md text-[10px] font-bold text-foreground text-center">
        {company}
      </div>
      <div className="absolute inset-0 grid place-items-center text-background/60 text-3xl font-bold">
        {company[0]}
      </div>
    </div>
  );
}
