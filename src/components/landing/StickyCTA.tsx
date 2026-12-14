import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function StickyCTA() {
  const [heroVisible, setHeroVisible] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const update = () => setIsMobile(window.innerWidth < 768);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    const hero = document.getElementById("book");
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroVisible(entry.isIntersecting);
      },
      { threshold: 0 },
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const footer = document.getElementById("site-footer");
    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setFooterVisible(entry.isIntersecting);
      },
      { threshold: 0, rootMargin: "0px 0px 80px 0px" },
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const visible = !footerVisible && !(isMobile && heroVisible);

  return (
    <div
      aria-hidden={!visible}
      className={cn(
        "fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur-md border-t border-border shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.08)] transition-transform duration-300 ease-out",
        visible ? "translate-y-0" : "translate-y-full pointer-events-none",
      )}
    >
      <div className="mx-auto max-w-7xl px-4 lg:px-8 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2 leading-none">
            <span className="text-sm sm:text-base text-muted-foreground line-through">₹1999</span>
            <span className="text-lg sm:text-xl font-bold text-primary">₹79 Only</span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">3 Hour Meta Ads Workshop</p>
        </div>
        <Button asChild variant="hero" size="lg">
          <a href="#book">Claim your spot →</a>
        </Button>
      </div>
    </div>
  );
}


