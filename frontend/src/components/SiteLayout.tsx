import { type PropsWithChildren, useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { Navbar } from "../features/landing/Navbar";
import { Footer } from "../features/landing/Footer";
import { MotionProvider, PageTransition } from "../features/landing/motion";
import { CountryProvider } from "../lib/country-provider";
import { EventGuide } from "../features/help/EventGuide";

function ScrollManager() {
  const { pathname, hash } = useLocation();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const behavior: ScrollBehavior = reducedMotion ? "auto" : "smooth";
    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        const target = document.getElementById(targetId);
        target?.scrollIntoView?.({ behavior, block: "start" });
      }, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo?.({ top: 0, behavior: "auto" });
  }, [pathname, hash, reducedMotion]);

  return null;
}

export function SiteLayout({ children }: PropsWithChildren) {
  const location = useLocation();
  return (
    <MotionProvider>
      <CountryProvider>
        <ScrollManager />
        <div className="flex min-h-screen flex-col bg-paper text-ink">
          <Navbar />
          <main className="flex-1">
            <PageTransition pageKey={location.pathname}>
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
