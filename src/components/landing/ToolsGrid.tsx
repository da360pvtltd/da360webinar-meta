import canvaAsset from "@/assets/canva.png.asset.json";
import chatgptAsset from "@/assets/chatgpt.png.asset.json";

type Tool = {
  name: string;
  tagline: string;
  description: string;
  logo: string;
  featured?: boolean;
  accent: "primary" | "accent" | "dark";
};

const tools: Tool[] = [
  {
    name: "Meta Business Suite",
    tagline: "Campaign Management",
    description: "Plan, schedule, and manage your Meta pages, ads, and insights from one place.",
    logo: "https://cdn.simpleicons.org/meta/0866FF",
    featured: true,
    accent: "primary",
  },
  {
    name: "Canva",
    tagline: "Creative Design",
    description: "Build scroll-stopping creatives, carousels, and story ads without a design team.",
    logo: canvaAsset.url,
    accent: "accent",
  },
  {
    name: "ChatGPT",
    tagline: "AI Writing & Strategy",
    description: "Draft ad copy, brainstorm angles, and refine your campaign messaging in seconds.",
    logo: "https://cdn.simpleicons.org/openai/000000",
    accent: "dark",
  },
  {
    name: "Manus",
    tagline: "Autonomous AI Agent",
    description: "Delegate research, reporting, and campaign prep to an agent that works end-to-end.",
    logo: "https://www.google.com/s2/favicons?domain=manus.im&sz=128",
    accent: "primary",
  },
  {
    name: "Meta AI",
    tagline: "Ad Optimization",
    description: "Leverage AI-powered recommendations to improve targeting, bidding, and performance.",
    logo: "https://cdn.simpleicons.org/meta/0866FF",
    accent: "accent",
  },
];


const accentClasses = {
  primary: {
    iconBg: "bg-primary/10 text-primary ring-primary/20",
    hoverBorder: "group-hover:border-primary/40",
  },
  accent: {
    iconBg: "bg-accent/15 text-accent ring-accent/30",
    hoverBorder: "group-hover:border-accent/40",
  },
  dark: {
    iconBg: "bg-dark-surface/10 text-dark-surface ring-dark-surface/20",
    hoverBorder: "group-hover:border-dark-surface/30",
  },
};

export function ToolsGrid() {
  const featured = tools.find((t) => t.featured);
  const rest = tools.filter((t) => !t.featured);

  return (
    <section id="tools" className="px-4 lg:px-8 mt-20">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-bold tracking-[0.2em] text-primary">{"\n"}</p>
        <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold max-w-2xl">
          Learn Essential Tools
        </h2>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {featured && (
            <div className="md:col-span-2 lg:col-span-1 lg:row-span-2 group rounded-3xl border border-border bg-gradient-to-br from-secondary to-secondary/40 p-7 lg:p-8 hover:bg-secondary/80 hover:border-primary/30 transition-all flex flex-col justify-between">
              <div>
                <div
                  className={`h-14 w-14 rounded-2xl grid place-items-center ring-1 bg-background ${accentClasses[featured.accent].iconBg}`}
                >
                  <img src={featured.logo} alt={`${featured.name} logo`} className="h-8 w-8 object-contain" loading="lazy" />

                </div>
                <p className="mt-6 text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">
                  Featured Tool
                </p>
                <h3 className="mt-2 text-2xl lg:text-3xl font-bold">{featured.name}</h3>
                <p className="mt-2 text-lg font-medium text-foreground/90">{featured.tagline}</p>
                <p className="mt-4 text-muted-foreground leading-relaxed">{featured.description}</p>
              </div>
              <div className="mt-8 inline-flex items-center text-sm font-semibold text-primary">
                Mastered in workshop
                <svg
                  className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
            </div>
          )}

          {rest.map((tool) => (
            <div
              key={tool.name}
              className={`group rounded-3xl border border-border bg-secondary/60 p-6 lg:p-7 hover:bg-secondary hover:shadow-soft transition-all ${accentClasses[tool.accent].hoverBorder}`}
            >
              <div
                className={`h-12 w-12 rounded-xl grid place-items-center ring-1 bg-background ${accentClasses[tool.accent].iconBg}`}
              >
                <img src={tool.logo} alt={`${tool.name} logo`} className="h-7 w-7 object-contain" loading="lazy" />
              </div>

              <h3 className="mt-5 text-xl font-bold">{tool.name}</h3>
              <p className="mt-1 font-medium text-foreground/80">{tool.tagline}</p>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{tool.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
