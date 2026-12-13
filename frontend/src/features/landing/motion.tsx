import { type PropsWithChildren } from 'react';
import { AnimatePresence, domAnimation, LazyMotion, m, useReducedMotion } from 'framer-motion';

export function MotionProvider({ children }: PropsWithChildren) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}

export function PageTransition({ children, pageKey }: PropsWithChildren<{ pageKey: string }>) {
  const reducedMotion = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div
        key={pageKey}
        initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reducedMotion ? 0 : -4 }}
        transition={{ duration: reducedMotion ? 0.15 : 0.24, ease: 'easeOut' }}
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}

export function SectionReveal({ children }: PropsWithChildren) {
  const reducedMotion = useReducedMotion();
  return (
    <m.div
      initial={{ opacity: 0, y: reducedMotion ? 0 : 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reducedMotion ? 0.2 : 0.5, ease: 'easeOut' }}
    >
      {children}
    </m.div>
  );
}
