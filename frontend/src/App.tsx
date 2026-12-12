import { NavLink, Route, Routes } from 'react-router-dom';

const links = ['Discover', 'Events', 'For organizers'];

function LandingPage() {
  return (
    <main className="min-h-screen bg-parchment text-ink">
      <section className="relative isolate overflow-hidden bg-navy px-6 pb-24 pt-6 text-white sm:px-10 lg:px-16">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_72%_18%,rgba(0,184,166,.32),transparent_25%),radial-gradient(circle_at_88%_72%,rgba(202,128,72,.26),transparent_23%)]" />
        <nav aria-label="Primary navigation" className="mx-auto flex max-w-7xl items-center justify-between gap-8">
          <NavLink className="flex items-center gap-3 font-semibold tracking-tight" to="/">
            <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-sm bg-emerald text-lg text-white">✦</span>
            <span>EventBookings</span>
          </NavLink>
          <div className="hidden items-center gap-7 text-sm text-slate-200 md:flex">
            {links.map((link) => <a href="#foundation" key={link}>{link}</a>)}
          </div>
          <span className="rounded-full border border-white/25 px-4 py-2 text-sm text-slate-100">M1 foundation</span>
        </nav>
        <div className="mx-auto grid max-w-7xl gap-12 pt-24 lg:grid-cols-[1.2fr_.8fr] lg:items-end">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-teal-200">A considered beginning</p>
            <h1 className="max-w-3xl font-display text-5xl leading-[1.04] sm:text-6xl">Great events deserve a graceful beginning.</h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-200">EventBookings is being shaped as a secure, dependable platform for every memorable gathering.</p>
          </div>
          <aside className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm">
            <p className="text-sm font-medium text-teal-100">Foundation milestone</p>
            <p className="mt-3 text-2xl font-semibold">Platform architecture is ready.</p>
            <p className="mt-3 text-sm leading-6 text-slate-200">Authentication, events and bookings will arrive in their approved milestones.</p>
          </aside>
        </div>
      </section>
      <section id="foundation" className="mx-auto grid max-w-7xl gap-5 px-6 py-14 sm:grid-cols-3 sm:px-10 lg:px-16">
        {[
          ['Designed to endure', 'Strict TypeScript, layered API boundaries and predictable error handling.'],
          ['Built to connect', 'React routing, Express health checks and PostgreSQL/Prisma configuration.'],
          ['Verified from day one', 'Test, lint, typecheck and production-build workflows are in place.'],
        ].map(([title, detail]) => (
          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm" key={title}>
            <span className="mb-6 block h-px w-12 bg-emerald" />
            <h2 className="font-display text-2xl text-navy">{title}</h2>
            <p className="mt-3 leading-7 text-slate-600">{detail}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

export function App() {
  return <Routes><Route path="*" element={<LandingPage />} /></Routes>;
}
