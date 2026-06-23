import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-background/85 backdrop-blur-md border-b border-border/60">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 h-16 md:h-20 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2 font-bold text-lg">
          <span className="grid place-items-center h-9 w-9 rounded-xl bg-gradient-primary text-primary-foreground">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="tracking-tight">AIgnite</span>
        </a>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-foreground/80">
          <a href="#tools" className="hover:text-foreground transition-colors">Upskill your Team</a>
          <a href="#mentor" className="hover:text-foreground transition-colors">About</a>
        </nav>
        <div className="flex items-center gap-2 md:gap-3">
          <Button variant="outline" size="sm" className="hidden sm:inline-flex">Login</Button>
          <Button variant="outline" size="sm">Apply as Mentor</Button>
        </div>
      </div>
    </header>
  );
}
