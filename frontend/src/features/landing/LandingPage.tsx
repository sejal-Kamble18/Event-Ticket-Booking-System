import { CategoryGrid } from "./CategoryGrid";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { MobileAppTeaser } from "./MobileAppTeaser";
import { SectionReveal } from "./motion";
import { LiveDiscovery } from "./LiveDiscovery";
import { OrganizerPromo } from "./OrganizerPromo";
import { Faq } from "./Faq";
import { SupportSection } from "./SupportSection";

export function LandingPage() {
  return (
    <>
      <Hero />
      <SectionReveal>
        <HowItWorks />
      </SectionReveal>
      <SectionReveal>
        <MobileAppTeaser />
      </SectionReveal>
      <SectionReveal>
        <CategoryGrid />
      </SectionReveal>
      <SectionReveal>
        <LiveDiscovery />
      </SectionReveal>
      <SectionReveal>
        <OrganizerPromo />
      </SectionReveal>
      <SectionReveal>
        <SupportSection />
      </SectionReveal>
      <SectionReveal>
        <Faq />
      </SectionReveal>
    </>
  );
}
