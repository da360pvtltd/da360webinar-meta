export function RealPractitioners() {
  return (
    <section className="px-4 lg:px-8 mt-16">
      <div className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-black via-black to-emerald-950 border border-emerald-900/50 px-8 py-10 sm:px-12 sm:py-12">
          <div className="absolute -left-2 top-4 text-emerald-400 text-3xl font-bold opacity-80">+</div>

          <div className="relative flex items-center gap-6 sm:gap-10">
            <div className="flex items-center gap-4 sm:gap-6">
              <p className="text-white/70 text-sm sm:text-base leading-tight">
                Learn<br />AI from
              </p>
              <div>
                <h3 className="text-white text-2xl sm:text-4xl font-bold leading-tight">Real Practitioners</h3>
                <p className="text-white/60 text-sm sm:text-base mt-1">not Professors or YouTubers</p>
              </div>
            </div>

            <div className="ml-auto hidden sm:flex items-end gap-1 h-24">
              {[0.55, 0.7, 0.85, 1, 0.92, 0.78, 0.6].map((h, i) => (
                <div
                  key={i}
                  className="w-8 sm:w-10 rounded-t-full bg-gradient-to-t from-emerald-500/80 to-emerald-300/90 shadow-[0_0_20px_rgba(16,185,129,0.45)]"
                  style={{ height: `${h * 100}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
