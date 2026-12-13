import { Container } from "../../components/ui/Container";
import { SectionHeading } from "../../components/ui/SectionHeading";

export function MobileAppTeaser() {
  return (
    <section id="mobile-app" className="bg-white py-16 sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHeading
            eyebrow="Organizer tools, wherever you are"
            title="Organise on the go using our app"
          />
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
            Publish, manage and share events right from your phone with our iOS
            or Android app.
          </p>
          <div
            className="mt-8 flex flex-wrap gap-3"
            aria-label="App availability"
          >
            <span className="app-availability">
              <span aria-hidden="true">Android</span>
              <strong>Coming Soon</strong>
            </span>
            <span className="app-availability">
              <span aria-hidden="true">iOS</span>
              <strong>Coming Soon</strong>
            </span>
          </div>
        </div>
        <div className="app-promo-visual" aria-label="Mobile apps coming soon">
          <div className="app-phone" aria-hidden="true">
            <div className="app-phone-camera" />
            <div className="app-phone-screen">
              <span className="app-phone-mark">EB</span>
              <span className="app-phone-line app-phone-line-short" />
              <span className="app-phone-line" />
              <span className="app-phone-event" />
              <span className="app-phone-line app-phone-line-medium" />
              <span className="app-phone-line app-phone-line-short" />
            </div>
          </div>
          <p>Our mobile apps are in development.</p>
        </div>
      </Container>
    </section>
  );
}
