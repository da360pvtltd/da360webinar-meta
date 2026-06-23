import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.svg";

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-background/85 backdrop-blur-md border-b border-border/60">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 h-16 md:h-20 flex items-center justify-between">
        <a href="#" className="flex items-center" aria-label="AIgnite home">
          <img src={logo} alt="AIgnite" className="h-8 md:h-10 w-auto" />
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
