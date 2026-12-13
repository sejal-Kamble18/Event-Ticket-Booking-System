import { Button } from "../../components/ui/Button";
import { Container } from "../../components/ui/Container";
import { useAuth } from "../../lib/auth-context";

export function OrganizerPromo() {
  const { user } = useAuth();
  const createHref = user
    ? "/organizer/events/new"
    : "/login?redirect=%2Forganizer%2Fevents%2Fnew";

  return (
    <section className="bg-white py-16 sm:py-24">
      <Container>
        <div className="split-promo">
          <div className="split-promo-image">
            <img
              src="https://www.eventbookings.com/wp-content/uploads/2026/06/img32546.webp"
              alt="Event organiser reviewing their event finances"
              loading="lazy"
            />
          </div>
          <div className="split-promo-copy">
            <p className="landing-eyebrow">Organizer tools</p>
            <h2>Get paid fast</h2>
            <p>
              Review confirmed bookings and booking revenue in your organizer
              dashboard. Payment checkout depends on backend configuration; this
              application does not provide organizer payouts or payout
              timelines, so funds availability is not guaranteed.
            </p>
            <Button to={createHref} className="mt-8">
              Get Started <span aria-hidden="true">→</span>
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
