export function PriceTag({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-baseline gap-2 rounded-full bg-dark-surface text-dark-surface-foreground px-4 py-2 text-sm font-semibold ${className}`}
    >
      <span className="text-muted-foreground line-through opacity-70">₹150</span>
      <span className="text-accent">₹79 Only</span>
    </span>
  );
}
