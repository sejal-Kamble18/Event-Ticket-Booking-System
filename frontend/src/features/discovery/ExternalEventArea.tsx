import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useCountry } from "../../lib/country-context";
import { countries } from "../../lib/countries";
import {
  fetchExternalEvents,
  type ExternalEventResult,
} from "../../lib/external-events";

type Props = { q?: string; category?: string; city?: string };

export function ExternalEventArea({ q = "", category = "", city = "" }: Props) {
  const { countryCode } = useCountry();
  const country =
    countries.find((item) => item.code === countryCode) ?? countries[0];
  const [keyword, setKeyword] = useState(q);
  const [location, setLocation] = useState(city);
  const [filters, setFilters] = useState({ q, city });
  const [state, setState] = useState<{
    key: string;
    result: ExternalEventResult;
  } | null>(null);
  const requestKey = JSON.stringify({
    countryCode,
    q: filters.q,
    city: filters.city,
    category,
  });

  useEffect(() => {
    let active = true;
    void fetchExternalEvents({
      countryCode,
      q: filters.q,
      city: filters.city,
      category,
    }).then((result) => {
      if (active) setState({ key: requestKey, result });
    });
    return () => {
      active = false;
    };
  }, [countryCode, filters.q, filters.city, category, requestKey]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilters({ q: keyword.trim(), city: location.trim() });
  }

  const result = state?.key === requestKey ? state.result : null;

  return (
    <section
      className="external-discovery"
      aria-labelledby="external-events-title"
    >
      <div className="external-discovery-heading">
        <div>
          <p className="landing-eyebrow">External listings · Ticketmaster</p>
          <h2 id="external-events-title">Events beyond our platform</h2>
          <p>
            These listings stay with their original ticket provider; bookings
            are not made in this app.
          </p>
        </div>
        <p className="country-context" aria-live="polite">
          <span aria-hidden="true">{country.flag}</span> Searching{" "}
          {country.name}
        </p>
      </div>

      <form className="external-search" onSubmit={search}>
        <label>
          <span>Event or artist</span>
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Search events"
          />
        </label>
        <label>
          <span>City (optional)</span>
          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Search a city"
          />
        </label>
        <button type="submit" className="button-primary">
          Search external events
        </button>
      </form>

      {result === null ? (
        <p className="external-state" role="status">
          Loading external listings…
        </p>
      ) : result.kind === "unsupported" ? (
        <div className="external-state" role="status">
          <h3>External listings are not verified for {country.name}.</h3>
          <p>
            Ticketmaster’s published market coverage does not name this country.
            We won’t show or invent third-party events for it.
          </p>
        </div>
      ) : result.kind === "unavailable" ? (
        <div className="external-state" role="status">
          <h3>External discovery is currently unavailable.</h3>
          <p>
            The provider may be unconfigured or temporarily unavailable. Events
            published on this platform can still be browsed above.
          </p>
        </div>
      ) : result.kind === "error" ? (
        <div className="external-state" role="alert">
          <h3>We couldn’t load external listings.</h3>
          <p>
            Please try this search again later. No sample events are
            substituted.
          </p>
        </div>
      ) : result.events.length === 0 ? (
        <p className="external-state" role="status">
          No matching Ticketmaster listings were returned for {country.name}.
        </p>
      ) : (
        <div className="external-event-grid">
          {result.events.map((event) => (
            <article key={event.id} className="external-event-card">
              {event.imageUrl ? (
                <img src={event.imageUrl} alt="" loading="lazy" />
              ) : (
                <div className="external-event-no-image" aria-hidden="true" />
              )}
              <div className="external-event-content">
                <p className="external-event-source">External · Ticketmaster</p>
                <h3>{event.name}</h3>
                {event.startsAt && (
                  <p>
                    {new Date(event.startsAt).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle:
                        event.startsAt.length > 10 ? "short" : undefined,
                    })}
                  </p>
                )}
                {(event.venue || event.city) && (
                  <p>{[event.venue, event.city].filter(Boolean).join(" · ")}</p>
                )}
                <a
                  href={event.ticketUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  View event at Ticketmaster <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
