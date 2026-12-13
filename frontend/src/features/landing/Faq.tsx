import { Container } from '../../components/ui/Container';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { faq } from './landing.content';

export function Faq() {
  return (
    <section className="bg-mist py-16 sm:py-24">
      <Container className="max-w-5xl">
        <SectionHeading eyebrow={faq.eyebrow} title={faq.title} />
        <div className="mt-10 divide-y divide-navy/15 border-y border-navy/15">
          {faq.items.map((item, index) => <details key={item.question} className="group py-5" open={index === 0}><summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-lg font-bold text-navy sm:text-xl">{item.question}<span aria-hidden="true" className="text-2xl text-navy transition group-open:rotate-45">+</span></summary><p className="mt-4 max-w-2xl leading-7 text-slate-600">{item.answer}</p></details>)}
        </div>
      </Container>
    </section>
  );
}
