import { useEffect, useState } from "react";
import { m, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { Container } from "../../components/ui/Container";
import { eventPageFeatures, media } from "./landing.content";

const toneClasses: Record<
  (typeof eventPageFeatures)[number]["tone"],
  string
> = {
  rose: "bg-rose-100 text-rose-700",
  sky: "bg-sky-100 text-sky-700",
  emerald: "bg-emerald-100 text-emerald-700",
  violet: "bg-violet-100 text-violet-700",
  amber: "bg-amber-100 text-amber-800",
  cyan: "bg-cyan-100 text-cyan-800",
};

function FeatureIcon({
  id,
}: {
  id: (typeof eventPageFeatures)[number]["id"];
}) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.9",
    className: "h-5 w-5",
    "aria-hidden": true as const,
  };
  switch (id) {
    case "responsive":
      return (
        <svg {...props}>
          <rect x="2" y="4" width="14" height="10" rx="2" />
          <path d="M2 18h10" />
          <rect x="15" y="9" width="7" height="12" rx="1.5" />
        </svg>
      );
    case "access":
      return (
        <svg {...props}>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
    case "deadline":
      return (
        <svg {...props}>
          <circle cx="12" cy="13" r="8" />
          <path d="M12 9v4l2.5 2.5M9 2h6" />
        </svg>
      );
    case "tiers":
      return (
        <svg {...props}>
          <rect x="3" y="6" width="13" height="13" rx="2" />
          <path d="M8 3h11a2 2 0 0 1 2 2v11" />
        </svg>
      );
    case "capacity":
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M3 10h18M12 14v4M10 16h4" />
        </svg>
      );
    case "custom":
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 9h18M8 13h4M8 17h8" />
        </svg>
      );
  }
}

export function EventPageShowcase() {
  const reducedMotion = useReducedMotion();
  const [secondsLeft, setSecondsLeft] = useState(6 * 86400 + 12 * 3600 + 35 * 60 + 17);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => (current > 0 ? current - 1 : 6 * 86400));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const days = String(Math.floor(secondsLeft / 86400)).padStart(2, "0");
  const hours = String(Math.floor((secondsLeft % 86400) / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section id="features" className="bg-white py-16 sm:py-24">
      <Container className="grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <m.div
          className="relative mx-auto w-full max-w-lg rounded-[2rem] bg-mist p-6 sm:p-8"
          initial={{ opacity: 0, y: reducedMotion ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-refined sm:p-5">
            <div className="flex items-center justify-between gap-4 border-b border-ink/5 pb-3">
              <div className="inline-flex flex-col items-center rounded-xl border border-ink/10 bg-paper px-3 py-1.5 text-center">
                <span className="font-display text-sm font-extrabold leading-none text-navy">
                  30
                </span>
                <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  JUN
                </span>
              </div>
              <div className="flex-1 space-y-1.5">
                <div className="h-2.5 w-3/4 rounded-full bg-slate-200" />
                <div className="h-2 w-1/2 rounded-full bg-slate-100" />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="col-span-2 h-36 overflow-hidden rounded-xl bg-navy sm:h-44">
                <img
                  src={media.nightStage}
                  alt="Live music stage performance"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="grid gap-2.5">
                <div className="overflow-hidden rounded-xl bg-navy">
                  <img
                    src={media.concertCrowd}
                    alt="Audience enjoying a concert"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="overflow-hidden rounded-xl bg-navy">
                  <img
                    src={media.communityGathering}
                    alt="Evening community gathering"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2 pb-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                About this event
              </p>
              <div className="h-2 w-full rounded-full bg-slate-100" />
              <div className="h-2 w-4/5 rounded-full bg-slate-100" />
            </div>
          </div>

          <m.div
            whileHover={reducedMotion ? undefined : { y: -3 }}
            transition={{ duration: 0.2 }}
            className="relative -mt-12 ml-auto w-64 rounded-2xl bg-navy p-5 text-center text-white shadow-2xl sm:w-72"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/75">
              Booking Ends
            </p>
            <div className="mt-3 grid grid-cols-4 gap-2 font-mono tabular-nums">
              {[
                [days, "Days"],
                [hours, "Hours"],
                [minutes, "Mins"],
                [seconds, "Secs"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-lg bg-white/10 px-2 py-2">
                  <span className="block text-base font-extrabold text-white">
                    {value}
                  </span>
                  <span className="block text-[9px] uppercase tracking-wider text-white/65">
                    {label}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-4 font-display text-lg font-extrabold text-accent tabular-nums">
              ₹499.00
            </p>
            <Link
              to="/events"
              className="mt-2.5 inline-flex w-full items-center justify-center rounded-lg bg-accent px-4 py-2 text-xs font-bold text-navy transition hover:bg-accent-light"
            >
              Book Now
            </Link>
          </m.div>
        </m.div>

        <div>
          <p className="eyebrow">Built for conversion</p>
          <h2 className="font-display text-3xl font-extrabold tracking-[-.04em] text-navy sm:text-5xl">
            Event page
          </h2>
          <div className="mt-9 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {eventPageFeatures.map((feature, index) => (
              <m.div
                key={feature.id}
                initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: reducedMotion ? 0.12 : 0.35,
                  delay: reducedMotion ? 0 : index * 0.04,
                }}
                className="flex flex-col items-start"
              >
                <span
                  className={`grid h-11 w-11 place-items-center rounded-full ${toneClasses[feature.tone]}`}
                >
                  <FeatureIcon id={feature.id} />
                </span>
                <h3 className="mt-3.5 font-display text-base font-bold text-ink">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">
                  {feature.copy}
                </p>
              </m.div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
