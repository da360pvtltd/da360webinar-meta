export function PriceTag({
  className = "",
  variant = "dark",
}: {
  className?: string;
  variant?: "dark" | "light";
}) {
  const isLight = variant === "light";
  return (
    <span
      className={`inline-flex items-baseline gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
        isLight
          ? "bg-hero-surface-foreground/10 text-hero-surface-foreground border border-hero-surface-foreground/15"
          : "bg-dark-surface text-dark-surface-foreground"
      } ${className}`}
    >
      <span className={`line-through opacity-70 ${isLight ? "text-hero-surface-foreground/70" : "text-muted-foreground"}`}>
        ₹150
      </span>
      <span className={isLight ? "text-hero-cta" : "text-accent"}>₹79 Only</span>
    </span>
  );
}
