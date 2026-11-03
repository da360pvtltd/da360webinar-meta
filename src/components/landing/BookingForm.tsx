import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, MapPin, Flame } from "lucide-react";
import { toast } from "sonner";
import { PriceTag } from "./PriceTag";
import razorpayLogo from "@/assets/razorpay-logo.png";

export function BookingForm({ className }: { className?: string }) {
  const [loading, setLoading] = useState(false);

  const validateForm = ({
    name,
    email,
    whatsapp,
  }: {
    name: string;
    email: string;
    whatsapp: string;
  }) => {
    if (!name.trim()) return "Name is required";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return "Enter a valid email";
    }

    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(whatsapp)) {
      return "Enter a valid 10-digit WhatsApp number, with or without +91";
    }

    return null;
  };

  const getUTMParams = () => {
    const params = new URLSearchParams(window.location.search);

    return {
      utm_source: params.get("utm_source") || "",
      utm_medium: params.get("utm_medium") || "",
      utm_campaign: params.get("utm_campaign") || "",
      utm_term: params.get("utm_term") || "",
      utm_content: params.get("utm_content") || "",
    };
  };

  const getIP = async () => {
    try {
      const res = await fetch("https://api.ipify.org?format=json");
      const data = await res.json();
      return data.ip;
    } catch {
      return "";
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const values = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      whatsapp: String(formData.get("whatsapp") || "")
        .replace(/\s+/g, "")
        .replace(/^\+91/, ""),
    };

    const error = validateForm(values);

    if (error) {
      toast.error(error);
      setLoading(false);
      return;
    }

    const ip = await getIP();

    const payload = {
      name: values.name,
      email: values.email,
      phone: values.whatsapp,

      ...getUTMParams(),

      ip,
      userAgent: navigator.userAgent,
    };

    try {
      const response = await fetch(
        "https://script.google.com/macros/s/AKfycbwmzHaUxqwn6bQ2o5sjoOTHyvEKnBwPj9OORP51QPGZhIs3ukYzsJLN-PSZC-7OSUzE/exec",
        {
          method: "POST",
          body: new URLSearchParams(payload as Record<string, string>),
        }
      );

      const data = await response.json();

      if (data.success) {
        toast.success("Seat reserved! Redirecting to payment...");

        window.location.href =
          "https://pages.razorpay.com/meta-seminar-nov26";
      } else {
        toast.error("Submission failed.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong.");
    }

    setLoading(false);
  };

  return (
    <div className={cn("relative w-full rounded-2xl bg-dark-surface/95 border border-primary/20 p-3 sm:p-5 shadow-glow h-full flex flex-col", className)}>
      {/* Top status bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-primary">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">IN-PERSON · JP NAGAR, BLR</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary">
          <Flame className="h-3 w-3 shrink-0" />
          5 seats left
        </span>
      </div>

      {/* Steps */}
      <div className="mt-3 flex items-center gap-1.5">
        {[
          { n: 1, t: "Fill details", s: "Details" },
          { n: 2, t: "Pay via Razorpay", s: "Pay" },
          { n: 3, t: "WhatsApp confirmation", s: "Confirm" },
        ].map((s, i) => (
          <div key={s.n} className="flex items-center gap-1.5 flex-1 min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="shrink-0 h-5 w-5 rounded-full bg-primary grid place-items-center text-primary-foreground text-[10px] font-bold">
                {s.n}
              </div>
              <p className="text-[10px] font-semibold text-dark-surface-foreground/90 truncate" title={s.t}>
                <span className="sm:hidden">{s.s}</span>
                <span className="hidden sm:inline">{s.t}</span>
              </p>
            </div>
            {i < 2 && <div className="flex-1 h-px bg-white/10 min-w-[6px]" />}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col justify-start gap-3">
        <Field id="name" name="name" label="Full name" placeholder="e.g. Priya Sharma" />
        <Field id="email" name="email" label="Email address" type="email" placeholder="you@example.com" />
        <Field id="whatsapp" name="whatsapp" label="WhatsApp number" type="tel" prefix="+91" placeholder="98765 43210" />

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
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

      {/* Trust bar */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-background text-foreground px-2 py-0.5 text-[11px] font-semibold">
          <img src={razorpayLogo} alt="Razorpay" className="h-3.5 w-3.5 object-contain" />
          Razorpay
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-dark-surface-foreground/70">
          <Lock className="h-3 w-3 shrink-0" />
          100% Secure
        </span>
        <span className="text-[11px] text-dark-surface-foreground/50">
          UPI · VISA · Mastercard · RuPay
        </span>
      </div>

      <p className="mt-2 text-center text-[10px] text-dark-surface-foreground/55 leading-relaxed">
        Instant confirmation on WhatsApp & Email · Full refund if cancelled at least 48 hrs before
      </p>
    </div>
  );
}

function Field({
  id,
  name,
  label,
  type = "text",
  placeholder,
  prefix,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  prefix?: string;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id} className="text-dark-surface-foreground/80 text-[11px] font-semibold uppercase tracking-wider">
        {label}
      </Label>

      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
            <span id={`${id}-prefix`} className="border-r border-white/10 pr-3 text-sm text-dark-surface-foreground/80">
              {prefix}
            </span>
          </span>
        )}
        <Input
          id={id}
          name={name}
          type={type}
          placeholder={placeholder}
          aria-describedby={prefix ? `${id}-prefix` : undefined}
          required
          className={cn(
            "h-12 sm:h-14 rounded-xl border-white/10 bg-white/5 text-dark-surface-foreground placeholder:text-dark-surface-foreground/40 focus-visible:ring-primary",
            prefix && "pl-16",
          )}
        />
      </div>
    </div>
  );
}