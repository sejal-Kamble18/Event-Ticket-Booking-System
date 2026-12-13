import { Button } from "../../components/ui/Button";
import { Container } from "../../components/ui/Container";
import { useAuth } from "../../lib/auth-context";
import { media } from "./landing.content";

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
              src={media.businessConference}
              alt="Event organisers collaborating at a conference"
              loading="lazy"
            />
          </div>
          <div className="split-promo-copy">
            <p className="landing-eyebrow">Organizer tools</p>
            <h2>Launch and manage in one workspace</h2>
            <p>
              Monitor confirmed bookings, live seat inventory, and INR revenue
              from your dashboard. Direct UPI and Pay at Venue checkout work out
              of the box, with optional Razorpay verification when configured.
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
