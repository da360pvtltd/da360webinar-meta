import { Button } from "@/components/ui/button";
import { Instagram, Linkedin, Youtube, Twitter, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 bg-gradient-dark text-dark-surface-foreground">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 pt-16 pb-32 lg:pb-16">
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <a href="#" className="flex items-center gap-2 font-bold text-xl">
              <span className="grid place-items-center h-10 w-10 rounded-xl bg-gradient-primary text-primary-foreground">
                <Sparkles className="h-5 w-5" />
              </span>
              AIgnite
            </a>
            <p className="mt-5 max-w-md text-dark-surface-foreground/70">
              Helping 10000+ professionals master AI, automate work, and build remarkable careers.
            </p>
            <div className="mt-6 flex gap-3">
              {[Instagram, Linkedin, Youtube, Twitter].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="h-10 w-10 grid place-items-center rounded-full bg-white/10 hover:bg-primary transition-colors"
                  aria-label="Social link"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold flex items-center gap-2">
              Best Kept Secrets <span className="text-accent">✨</span>
            </h3>
            <p className="mt-3 text-dark-surface-foreground/70 text-sm leading-relaxed">
              Be the first to find out about the newest programs, workshops, and community activities—plus industry news, articles, and special reports.
            </p>
            <form className="mt-5 flex flex-col sm:flex-row gap-3" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                required
                placeholder="Enter your email"
                className="flex-1 rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-sm placeholder:text-dark-surface-foreground/50 focus:outline-none focus:border-primary"
              />
              <Button variant="hero" size="lg" type="submit">Subscribe</Button>
            </form>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-4 text-sm text-dark-surface-foreground/60">
          <p>© 2026 Sisinty Pvt. Ltd. All rights reserved</p>
          <div className="flex flex-wrap gap-6">
            <a href="#" className="hover:text-dark-surface-foreground">Contact Us</a>
            <a href="#" className="hover:text-dark-surface-foreground">Privacy Policy</a>
            <a href="#" className="hover:text-dark-surface-foreground">Refund Policy</a>
            <a href="#" className="hover:text-dark-surface-foreground">Terms & Conditions</a>
            <a
              href="https://wa.me/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:text-primary/80"
            >
              WhatsApp us →
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
