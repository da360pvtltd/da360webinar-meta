const learners = [
  { name: "Adarsh Gupta", img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/adarsh-gupta.png" },
  { name: "Amala Sharika", img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/amala-sharika.png" },
  { name: "Khushi Surana", img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/khushi-surana.png" },
  { name: "Krithik Kumar", img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/krithik-kumar.png" },
  { name: "Megha Lodha", img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/megha-lodha.png" },
  { name: "Pooja M", img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/pooja-m.png" },
  { name: "Sanjay HR", img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/sanjay-hr.png" },
  { name: "Vishnu", img: "https://confirmation.digitalacademy360.com/da360-admin/images/students/vishnu.png" },
];

export function SocialProof() {
  return (
    <section className="px-4 lg:px-8 mt-12">
      <div className="mx-auto max-w-7xl">
        <div className="rounded-3xl bg-secondary/70 border border-border p-8 lg:p-10 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold">10,000+ Learners</h2>
              <p className="mt-2 text-muted-foreground">have received benefits from our programs</p>
            </div>
            <CountriesCluster />
          </div>


          <div className="mt-8 relative">
            <div className="flex gap-4 overflow-hidden mask-fade">
              <div className="flex gap-4 animate-marquee">
                {[...learners, ...learners].map((l, i) => (
                  <LearnerCard key={i} name={l.name} img={l.img} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee { animation: marquee 40s linear infinite; }
        .mask-fade { mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
      `}</style>
    </section>
  );
}

function LearnerCard({ name, img }: { name: string; img: string }) {
  return (
    <div className="shrink-0 w-40 h-56 rounded-2xl overflow-hidden relative bg-foreground/10 ring-1 ring-border">
      <img
        src={img}
        alt={name}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-x-2 bottom-2 bg-background/90 backdrop-blur px-2 py-1.5 rounded-md text-xs font-bold text-foreground text-center">
        {name}
      </div>
    </div>
  );
}

const countryCodes = [
  "in","us","gb","ca","au","ae","sg","de","fr","nl",
  "es","it","jp","kr","cn","br","mx","za","ng","ke",
  "sa","qa","kw","om","bh","my","id","ph","th","vn",
  "nz","ie","ch",
];

function CountriesCluster() {
  const visible = countryCodes.slice(0, 10);
  const extra = countryCodes.length - visible.length;
  return (
    <div className="flex flex-col items-start sm:items-end gap-2">
      <div className="flex -space-x-2">
        {visible.map((code) => (
          <img
            key={code}
            src={`https://flagcdn.com/w80/${code}.png`}
            alt={code}
            loading="lazy"
            className="h-8 w-8 rounded-full object-cover ring-2 ring-background"
          />
        ))}
        <div className="h-8 min-w-8 px-2 rounded-full bg-foreground text-background text-xs font-bold grid place-items-center ring-2 ring-background">
          +{extra}
        </div>
      </div>
      <span className="text-sm font-semibold text-muted-foreground">33 Countries</span>
    </div>
  );
}

