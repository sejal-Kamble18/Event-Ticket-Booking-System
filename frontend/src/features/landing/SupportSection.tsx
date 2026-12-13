import { Link } from "react-router-dom";
import { Container } from "../../components/ui/Container";
import { media } from "./landing.content";

export function SupportSection() {
  return (
    <section className="bg-mist py-16 sm:py-24">
      <Container>
        <div className="support-promo">
          <img
            src={media.supportTeam}
            alt="Event operations colleagues working together around a table"
            loading="lazy"
          />
          <div>
            <p className="landing-eyebrow">Help when you need it</p>
            <h2>Dedicated guidance</h2>
            <p>
              Our Help Centre and Buddy assistant provide immediate guidance on
              registration, event publishing, seat management, and ticket
              cancellations.
            </p>
            <Link to="/help" className="button-light mt-7">
              Open Help Centre <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
