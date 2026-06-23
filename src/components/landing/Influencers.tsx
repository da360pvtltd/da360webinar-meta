import creators from "@/assets/creators.jpg";

export function Influencers() {
  return (
    <section className="px-4 lg:px-8 mt-24">
      <div className="mx-auto max-w-7xl grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-primary">GLOBALLY ACCLAIMED</p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
            Recommended by your Favourite Influencers and Creators
          </h2>
        </div>

        <div className="relative rounded-3xl bg-gradient-dark text-dark-surface-foreground p-8 sm:p-10 overflow-hidden">
          <div className="absolute inset-0 grid-pattern opacity-60 pointer-events-none" />
          <div className="absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
          <div className="relative grid grid-cols-[1fr_auto] gap-6 items-end">
            <div>
              <p className="text-lg sm:text-xl font-medium leading-snug">
                "I attended the workshop & I loved it and would give it 5/5 stars."
              </p>
              <p className="mt-6 font-bold text-lg">Abhi & Niyu</p>
              <p className="text-sm text-dark-surface-foreground/65">Youtube Content Creators</p>

              <div className="mt-6 flex -space-x-3">
                {[0,1,2,3].map((i) => (
                  <div
                    key={i}
                    className="h-10 w-10 rounded-full ring-2 ring-dark-surface bg-cover bg-center"
                    style={{ backgroundImage: `url(${creators})`, filter: `hue-rotate(${i*30}deg)` }}
                  />
                ))}
                <div className="h-10 w-10 rounded-full ring-2 ring-dark-surface bg-primary text-primary-foreground grid place-items-center text-xs font-bold">
                  +12
                </div>
              </div>
            </div>
            <img
              src={creators}
              alt="Featured creators"
              loading="lazy"
              width={768}
              height={768}
              className="hidden sm:block h-48 w-40 object-cover rounded-2xl ring-1 ring-white/10"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
