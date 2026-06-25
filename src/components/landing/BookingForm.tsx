import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Minus } from "lucide-react";
import { toast } from "sonner";
import { PriceTag } from "./PriceTag";
import razorpayLogo from "@/assets/razorpay-logo.png.asset.json";

export function BookingForm() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Seat reserved! Redirecting to payment...");
    }, 800);
  };

  return (
    <div className="relative rounded-2xl bg-dark-surface/95 border border-primary/20 p-4 sm:p-5 shadow-glow">
      <div className="flex items-center justify-center gap-2 rounded-full border border-primary/40 bg-primary/5 px-3 py-1.5 text-[10px] font-bold tracking-wider text-primary">
        <Minus className="h-3 w-3" />
        ONLY · IN-PERSON · JP NAGAR, BANGALORE
      </div>

      <div className="mt-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-center text-xs font-semibold text-primary">
        5 seats left
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {[
          { n: 1, t: "Fill details" },
          { n: 2, t: "Pay via Razorpay" },
          { n: 3, t: "WhatsApp confirmation" },
        ].map((s) => (
          <div
            key={s.n}
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-center"
          >
            <div className="mx-auto h-5 w-5 rounded-full bg-primary grid place-items-center text-primary-foreground text-[10px] font-bold">
              {s.n}
            </div>
            <p className="mt-1 text-[10px] font-semibold text-dark-surface-foreground leading-tight">
              {s.t}
            </p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-3 space-y-2.5">
        <Field id="name" label="Full name" placeholder="e.g. Priya Sharma" />
        <Field id="email" label="Email address" type="email" placeholder="you@example.com" />
        <Field
          id="whatsapp"
          label="WhatsApp number"
          placeholder="+91 98xxxxxxxx"
        />

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <Button
            type="submit"
            variant="hero"
            size="default"
            className="flex-1"
            disabled={loading}
          >
            {loading ? "Reserving..." : "Book Your Seat Now →"}
          </Button>
          <PriceTag className="justify-center sm:justify-start" />
        </div>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-background text-foreground px-3 py-1 font-semibold">
          <img src={razorpayLogo.url} alt="Razorpay" className="h-4 w-4 object-contain" />
          Razorpay
        </span>
        <span className="inline-flex items-center gap-1.5 text-dark-surface-foreground/80">
          <Lock className="h-3.5 w-3.5" />
          100% Secure
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        {["UPI", "VISA", "Mastercard", "RuPay"].map((p) => (
          <span
            key={p}
            className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-medium text-dark-surface-foreground/80"
          >
            {p}
          </span>
        ))}
      </div>

      <p className="mt-2 text-center text-[10px] text-dark-surface-foreground/70">
        Instant confirmation on WhatsApp & email
      </p>
      <p className="text-center text-[10px] text-dark-surface-foreground/55">
        Full refund if you cancel 48 hours before the event.
      </p>
      <div className="mt-2 border-t border-white/10 pt-1.5 text-center text-[10px] text-dark-surface-foreground/50">
        We never share your details. No spam, ever.
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  type = "text",
  placeholder,
}: {
  id: string;
  label: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id} className="text-dark-surface-foreground text-xs font-semibold">
        {label}
      </Label>
      <Input
        id={id}
        type={type}
        placeholder={placeholder}
        required
        className="h-10 rounded-xl border-white/10 bg-white/5 text-dark-surface-foreground placeholder:text-dark-surface-foreground/40 focus-visible:ring-primary"
      />
    </div>
  );
}
