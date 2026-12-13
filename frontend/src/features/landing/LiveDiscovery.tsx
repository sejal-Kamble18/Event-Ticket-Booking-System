import { Link } from "react-router-dom";
import { Container } from "../../components/ui/Container";
import { SectionHeading } from "../../components/ui/SectionHeading";
import { EventArea } from "../discovery/EventArea";
import { ExternalEventArea } from "../discovery/ExternalEventArea";
import { SearchForm } from "../discovery/SearchForm";
import { search } from "./landing.content";

export function LiveDiscovery() {
  return (
    <section id="live-discovery" className="bg-white py-16 sm:py-24">
      <Container>
        <div className="rounded-[2rem] bg-navy px-6 py-8 text-white shadow-refined sm:px-10 sm:py-11">
          <p className="landing-eyebrow">{search.eyebrow}</p>
          <h2 className="max-w-2xl font-display text-3xl font-extrabold tracking-[-.05em] sm:text-5xl">
            {search.title}
          </h2>
          <p className="mt-4 max-w-xl text-white/70">{search.copy}</p>
          <SearchForm />
        </div>
        <div className="mt-16">
          <SectionHeading
            eyebrow="Our platform"
            title="Upcoming events from our organizers."
            action={
              <Link className="text-link text-sm" to="/events">
                Explore all events →
              </Link>
            }
          />
          <div className="mt-10">
            <EventArea />
          </div>
        </div>
        <div className="mt-16">
          <ExternalEventArea />
        </div>
      </Container>
    </section>
  );
}
