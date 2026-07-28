import { Diamond } from "lucide-react";

const audiences = [
  "Students & Job Seekers",
  "Working Professionals",
  "Freelancers & Consultants",
  "Founders & Entrepreneurs",
  "Marketers & Content Creators",
  "Business Owners",
];

export function WorkshopFor() {
  return (
    <section id="workshop-for" className="pt-16 md:pt-24 pb-6 md:pb-8 bg-background">
      <div className="container mx-auto px-4 max-w-6xl">
        <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
          Who Is This Workshop For?
        </h2>
        <p className="text-base md:text-lg text-muted-foreground mb-10 max-w-3xl">
          Thousands of business owners, marketers, and freelancers use Meta Ads to generate leads, grow their brand, and scale their business profitably.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {audiences.map((item) => (
            <div
              key={item}
              className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 px-5 py-4"
            >
              <Diamond className="h-4 w-4 fill-foreground text-foreground shrink-0" />
              <span className="text-foreground font-medium">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
