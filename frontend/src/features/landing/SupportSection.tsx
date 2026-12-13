import { Link } from "react-router-dom";
import { Container } from "../../components/ui/Container";

export function SupportSection() {
  return (
    <section className="bg-mist py-16 sm:py-24">
      <Container>
        <div className="support-promo">
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85"
            alt="Colleagues working together around a table"
            loading="lazy"
          />
          <div>
            <p className="landing-eyebrow">Help when you need it</p>
            <h2>Dedicated support</h2>
            <p>
              Our Help Centre and Buddy offer guidance on registration, event
              publishing, bookings and account workflows. A human support
              channel is not configured in this application.
            </p>
            <Link to="/help" className="button-light mt-7">
              Get Started <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
