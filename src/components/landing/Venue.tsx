export function Venue() {
  const address = "Digital Academy 360, 46/A, 1st Main Rd, opposite Mini Forest, Sarakki Industrial Layout, 3rd Phase, J. P. Nagar, Bangalore, Karnataka 560078";
  const mapsQuery = encodeURIComponent("Digital Academy 360, JP Nagar, Bangalore");

  return (
    <section id="venue" className="px-4 lg:px-8 mt-24">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <p className="text-xs font-bold tracking-[0.3em] text-primary">WHERE WE MEET</p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold">
            Meet us at <span className="text-primary">JP Nagar</span>, Bangalore
          </h2>
        </div>

        <div className="mt-10 grid lg:grid-cols-2 gap-6 items-stretch">
          <div className="rounded-3xl overflow-hidden border border-border bg-secondary aspect-[4/3] lg:aspect-auto">
            <iframe
              title="Digital Academy 360 location"
              src={`https://www.google.com/maps?q=${mapsQuery}&output=embed`}
              className="w-full h-full min-h-[320px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            
          </div>

          <div className="rounded-3xl border border-border bg-secondary p-8 flex flex-col">
            <h3 className="text-2xl font-bold text-foreground">Digital Academy 360 Head Centre</h3>

            <div className="mt-6 space-y-5 text-foreground/85">
              <div className="flex gap-3">
                <span aria-hidden className="text-lg">📍</span>
                <p className="leading-relaxed">{address}</p>
              </div>
              <div className="flex gap-3">
                <span aria-hidden className="text-lg">🚇</span>
                <p>Nearest Metro: Jayadeva Hospital (Yellow Line) 3 min auto</p>
              </div>
              <div className="flex gap-3">
                <span aria-hidden className="text-lg">🅿️</span>
                <p>Free parking available in the basement</p>
              </div>
            </div>

            <div className="mt-8">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-primary text-primary px-6 py-3 font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                Get Directions →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
