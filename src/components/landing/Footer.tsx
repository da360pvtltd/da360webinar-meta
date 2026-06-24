import da360Logo from "@/assets/da360-logo.svg.asset.json";

const footerLinks = [
  { label: "Privacy Policy", href: "https://www.digitalacademy360.com/da360-privacy-policy" },
  { label: "Terms and Conditions", href: "https://www.digitalacademy360.com/terms-conditions" },
  { label: "Refund Policy", href: "https://www.digitalacademy360.com/refund-policy" },
  {
    label: "WhatsApp us →",
    href: "https://wa.me/9035354441",
    target: "_blank",
    rel: "noopener noreferrer",
    highlight: true,
  },
];

export function Footer() {
  return (
    <footer className="bg-dark-surface text-dark-surface-foreground">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <a href="#" className="flex items-center gap-2 font-bold text-lg">
              <span className="grid place-items-center h-8 w-8 rounded-lg bg-gradient-primary text-primary-foreground">
                <Sparkles className="h-4 w-4" />
              </span>
              AIgnite
            </a>
            <span className="text-dark-surface-foreground/60 text-sm">
              © 2026 Sisinty Pvt. Ltd. All rights reserved
            </span>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-6 text-sm">
            {footerLinks.map((link, i) => (
              <a
                key={i}
                href={link.href}
                target={link.target}
                rel={link.rel}
                className={
                  link.highlight
                    ? "font-semibold text-primary hover:text-primary/80 transition-colors"
                    : "text-dark-surface-foreground/70 hover:text-dark-surface-foreground transition-colors"
                }
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
