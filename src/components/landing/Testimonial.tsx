import { useState } from "react";
import { Quote } from "lucide-react";

const testimonials = [
  { quote: "I'm not a tech person at all, but this workshop made everything click. Now I use AI for emails, content, and even presentations. Life-changing stuff.", name: "Jonathan P." },
  { quote: "Saved me 15+ hours every single week. The frameworks are gold and the mentor knows exactly what working professionals need.", name: "Priya S." },
  { quote: "Best 3 hours I've invested in my career this year. I built my first AI workflow during the session itself.", name: "Marcus L." },
  { quote: "Finally, an AI training that's actually practical. No fluff, just tools I started using the next morning.", name: "Anika R." },
];

export function Testimonial() {
  const [i, setI] = useState(1);
  const t = testimonials[i];
  return (
    <section className="px-4 lg:px-8 mt-12">
      <div className="mx-auto max-w-7xl relative rounded-3xl bg-secondary border border-border p-8 sm:p-14 lg:p-20 overflow-hidden">
        <Quote className="absolute top-8 left-8 h-16 w-16 text-accent/40" />
        <Quote className="absolute bottom-8 right-8 h-16 w-16 text-accent/40 rotate-180" />
        <div className="relative max-w-3xl mx-auto text-center">
          <p className="text-xl sm:text-2xl lg:text-3xl font-medium leading-snug text-foreground">
            "{t.quote}"
          </p>
          <p className="mt-8 font-semibold text-foreground">{t.name}</p>
          <div className="mt-5 flex justify-center gap-2">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setI(idx)}
                aria-label={`Testimonial ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${idx === i ? "w-8 bg-primary" : "w-2 bg-muted-foreground/30"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
