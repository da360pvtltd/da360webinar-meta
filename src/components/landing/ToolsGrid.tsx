import { Mail, Headphones, Search, FileText, Video, Rocket, Presentation, Table, Globe } from "lucide-react";

const tools = [
  { icon: Mail, label: "Get AI to Reply to Your Emails" },
  { icon: Headphones, label: "Get an Assistant for Tasks" },
  { icon: Search, label: "Summarize Anything on Web" },
  { icon: FileText, label: "Uncover Insights from Docs" },
  { icon: Video, label: "Create Content from Long Videos" },
  { icon: Rocket, label: "Supercharge your Productivity" },
  { icon: Presentation, label: "Create PPTs in Minutes" },
  { icon: Table, label: "Become an Excel Pro" },
  { icon: Globe, label: "Create Websites in Seconds" },
];

export function ToolsGrid() {
  return (
    <section id="tools" className="px-4 lg:px-8 mt-20">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-bold tracking-[0.2em] text-primary">CURRICULUM</p>
        <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold max-w-2xl">
          Learn 15+ Essential AI Tools
        </h2>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="group rounded-2xl border border-border bg-secondary/60 p-6 hover:bg-secondary hover:border-primary/40 hover:shadow-soft transition-all"
            >
              <div className="h-11 w-11 rounded-xl bg-background grid place-items-center border border-border group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors">
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-5 font-semibold text-lg">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
