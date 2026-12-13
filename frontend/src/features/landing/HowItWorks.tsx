import { Container } from "../../components/ui/Container";
import { SectionHeading } from "../../components/ui/SectionHeading";
import conferenceAudience from "../../assets/landing/conference-audience.jpg";
import { steps } from "./landing.content";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-mist py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="For organisers and attendees"
          title="From event idea to booking management."
        />
        <div className="how-it-works-layout mt-12">
          <ol className="workflow-timeline">
            {steps.map((step) => (
              <li key={step.number}>
                <span aria-hidden="true">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.copy}</p>
                </div>
              </li>
            ))}
          </ol>
          <figure className="workflow-visual">
            <img
              src={conferenceAudience}
              alt="Attendees gathering for a conference"
              loading="lazy"
            />
            <figcaption>
              <span>One connected workflow</span>
              <strong>Publish with clarity. Manage with confidence.</strong>
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  );
}
