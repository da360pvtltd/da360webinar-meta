import { Button } from "@/components/ui/button";

export function StickyCTA() {
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur-md border-t border-border shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.08)]">
      <div className="mx-auto max-w-7xl px-4 lg:px-8 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2 leading-none">
            <span className="text-lg sm:text-xl font-bold text-primary">FREE</span>
            <span className="text-sm sm:text-base text-muted-foreground line-through">₹1,999</span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">3 Hour AI Workshop</p>
        </div>
        <Button variant="hero" size="lg">Claim your spot →</Button>
      </div>
    </div>
  );
}
