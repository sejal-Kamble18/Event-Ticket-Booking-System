import { type PropsWithChildren } from "react";
import { Navbar } from "../features/landing/Navbar";
import { Footer } from "../features/landing/Footer";
import { MotionProvider, PageTransition } from "../features/landing/motion";
import { useLocation } from "react-router-dom";
import { CountryProvider } from "../lib/country-provider";
import { EventGuide } from "../features/help/EventGuide";

export function SiteLayout({ children }: PropsWithChildren) {
  const location = useLocation();
  return (
    <MotionProvider>
      <CountryProvider>
        <div className="flex min-h-screen flex-col bg-paper text-ink">
          <Navbar />
          <main className="flex-1">
            <PageTransition pageKey={`${location.pathname}${location.search}`}>
              {children}
            </PageTransition>
          </main>
          <Footer />
          <EventGuide />
        </div>
      </CountryProvider>
    </MotionProvider>
  );
}
