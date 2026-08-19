const testimonials = [
  {
    quote: "I came in knowing nothing about Meta Ads. By the end of the workshop, I had launched my first campaign and started getting real leads for my business.",
    name: "Adarsh Gupta",
    role: "Small Business Owner",
    img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/adarsh-gupta.png",
  },
  {
    quote: "The targeting and creative strategy alone was worth 10x the price. My cost per lead dropped by more than half within the first week of applying it.",
    name: "Amala Sharika",
    role: "Performance Marketer",
    img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/amala-sharika.png",
  },
  {
    quote: "Super practical, zero fluff. We actually built campaigns live in the session,\u00a0 no theory dumps. Best 3 hours I've spent on my marketing skills.",
    name: "Khushi Surana",
    role: "Freelance Marketer",
    img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/khushi-surana.png",
  },
  {
    quote: "I finally understand how Meta Ads actually work audiences, creatives, budgets, the whole funnel. Confident enough now to run ads for clients.",
    name: "Krithik Kumar",
    role: "Marketing Consultant",
    img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/krithik-kumar.png",
  },
  {
    quote: "Loved how beginner-friendly the workshop was. The mentor broke down ad strategy so simply that I launched my first ad the same evening.",
    name: "Megha Lodha",
    role: "D2C Founder",
    img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/megha-lodha.png",
  },
  {
    quote: "Easily the most actionable session I've attended. My ROAS doubled in the first month after applying the campaign structure they taught.",
    name: "Sanjay HR",
    role: "Growth Lead",
    img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/sanjay-hr.png",
  },
];

export function Testimonial() {
  return (
    <section className="px-4 lg:px-8 mt-12">
      <div className="mx-auto max-w-7xl">
        {/* <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">What Our Learners Say</h2>
          <p className="mt-3 text-muted-foreground">
            Real outcomes from real learners who took the workshop and started running Meta ads with confidence.
          </p>
        </div> */}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <article
              key={t.name}
              className="rounded-2xl bg-secondary border border-border p-6 flex flex-col h-full hover:shadow-soft transition-shadow"
            >
              <p className="text-foreground/90 leading-relaxed text-[15px] flex-1">
                "{t.quote}"
              </p>
              <div className="mt-6 pt-5 border-t border-border flex items-center gap-3">
                <img
                  src={t.img}
                  alt={t.name}
                  loading="lazy"
                  className="h-11 w-11 rounded-full object-cover ring-1 ring-border"
                />
                <div>
                  <p className="font-semibold text-foreground text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
                <span className="ml-auto text-accent text-sm tracking-wider">★★★★★</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
