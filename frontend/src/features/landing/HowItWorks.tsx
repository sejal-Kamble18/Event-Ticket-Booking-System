import { m, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { Container } from "../../components/ui/Container";
import { SectionHeading } from "../../components/ui/SectionHeading";
import { media, steps } from "./landing.content";

const previewTiers = [
  { name: "Single Ticket", desc: "General seating with instant pass", price: "₹499" },
  { name: "Group Ticket", desc: "Reserve seats together for your team", price: "₹1,299" },
  { name: "VIP Ticket", desc: "Priority entry and front-row access", price: "₹2,499" },
] as const;

export function HowItWorks() {
  const reducedMotion = useReducedMotion();

  return (
    <section id="how-it-works" className="bg-mist py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Simple organizer workflow"
          title="How it works"
        />
        <div className="mt-12 grid items-center gap-12 lg:grid-cols-[1fr_0.95fr] lg:gap-16">
          <div className="relative mx-auto w-full max-w-xl pb-8 sm:pr-12">
            <div className="relative h-80 overflow-hidden rounded-3xl bg-navy shadow-refined sm:h-[420px]">
              <img
                src={media.conferenceAudience}
                alt="Organiser presenting at a conference"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>

            <m.div
              initial={{ opacity: 0, y: reducedMotion ? 0 : 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: reducedMotion ? 0.15 : 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative -mt-32 ml-auto w-[92%] max-w-xs overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-2xl sm:absolute sm:bottom-0 sm:right-0 sm:mt-0"
            >
              <div className="bg-gradient-to-br from-navy via-[#142a4a] to-[#1e3f6e] px-5 py-5 text-center text-white">
                <p className="font-display text-lg font-extrabold tracking-tight">
                  MY EVENTS
                </p>
                <p className="mt-0.5 font-mono text-xs font-bold text-accent">
                  2026
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs font-bold text-ink">Ticket Types</p>
                <div className="mt-3 divide-y divide-ink/10">
                  {previewTiers.map((tier) => (
                    <div
                      key={tier.name}
                      className="flex items-start justify-between gap-3 py-2.5"
                    >
                      <div>
                        <p className="text-xs font-bold text-ink">{tier.name}</p>
                        <p className="text-[11px] text-slate-500">{tier.desc}</p>
                      </div>
                      <span className="font-mono text-xs font-bold text-navy tabular-nums">
                        {tier.price}
                      </span>
                    </div>
                  ))}
                </div>
                <Link
                  to="/events"
                  className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy/90"
                >
                  Book Now
                </Link>
              </div>
            </m.div>
          </div>

          <ol className="grid gap-8">
            {steps.map((step, index) => (
              <m.li
                key={step.number}
                initial={{ opacity: 0, x: reducedMotion ? 0 : 14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: reducedMotion ? 0.15 : 0.4,
                  delay: reducedMotion ? 0 : index * 0.08,
                }}
                className="flex items-start gap-6"
              >
                <span
                  aria-hidden="true"
                  className="w-10 shrink-0 font-display text-5xl font-extrabold leading-none text-accent sm:text-6xl"
                >
                  {step.number}
                </span>
                <div>
                  <h3 className="font-display text-xl font-bold text-navy sm:text-2xl">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-slate-600 sm:text-base">
                    {step.copy}
                  </p>
                </div>
              </m.li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
