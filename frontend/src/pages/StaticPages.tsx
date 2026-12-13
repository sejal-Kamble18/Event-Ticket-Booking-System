import { Link } from "react-router-dom";
import { brand } from "../config/brand";
export function InformationPage({
  title,
  copy,
}: {
  title: string;
  copy: string;
}) {
  return (
    <section className="shell page-space narrow">
      <p className="eyebrow">{brand.name}</p>
      <h1 className="page-title">{title}</h1>
      <p className="page-intro">{copy}</p>
      <Link className="button-primary mt-8" to="/events">
        Explore events
      </Link>
    </section>
  );
}
export function ContactPage() {
  return (
    <section className="shell page-space narrow">
      <p className="eyebrow">Contact and demos</p>
      <h1 className="page-title">Let’s find the right next step.</h1>
      <p className="page-intro">
        A contact form and demo-scheduling service are not configured in this
        application. The Help Centre and Buddy explain the workflows that are
        available without implying a human support channel.
      </p>
      <Link className="button-primary mt-8" to="/help">
        Open the Help Centre
      </Link>
    </section>
  );
}
export function HelpCentrePage() {
  return (
    <section className="shell page-space narrow">
      <p className="eyebrow">Help Centre</p>
      <h1 className="page-title">Clear answers for every step.</h1>
      <p className="page-intro">
        Use Buddy for help with the workflows this application supports. It is
        an automated guide, cannot access account or payment data, and does not
        replace human support.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link className="help-card" to="/register">
          <strong>Account access</strong>
          <span>Register or sign in to manage your events and bookings.</span>
        </Link>
        <Link className="help-card" to="/events">
          <strong>Find an event</strong>
          <span>Search platform listings and supported external events.</span>
        </Link>
        <Link className="help-card" to="/organizer/events/new">
          <strong>Create an event</strong>
          <span>Publish an event and manage ticket types and capacity.</span>
        </Link>
        <Link className="help-card" to="/account/bookings">
          <strong>Bookings and cancellations</strong>
          <span>Review your bookings and their cancellation status.</span>
        </Link>
      </div>
      <p className="mt-8 rounded-2xl border border-navy/10 bg-white p-5 text-sm leading-6 text-slate-600">
        A support-ticket inbox, demo scheduler, refund workflow and organizer
        payout service are not configured in this build. Payment checkout is
        available only when the backend payment provider is configured.
      </p>
    </section>
  );
}
export function ConnectedFeature({ title }: { title: string }) {
  return (
    <section className="shell page-space narrow">
      <p className="eyebrow">Service connection required</p>
      <h1 className="page-title">{title}</h1>
      <p className="page-intro">
        This area is ready for its real API contract. It does not show invented
        account, booking, organizer or administrative data while authentication
        and PostgreSQL services are unavailable.
      </p>
      <Link className="button-secondary mt-8" to="/help">
        View integration status
      </Link>
    </section>
  );
}
export function NotFound() {
  return (
    <section className="shell page-space narrow">
      <p className="eyebrow">404</p>
      <h1 className="page-title">This route has not found its crowd.</h1>
      <p className="page-intro">
        Return to discovery and find a place to begin.
      </p>
      <Link className="button-primary mt-8" to="/">
        Back home
      </Link>
    </section>
  );
}
