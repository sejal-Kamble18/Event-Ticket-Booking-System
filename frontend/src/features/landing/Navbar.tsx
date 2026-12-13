import { Link, useLocation, useNavigate } from "react-router-dom";
import { Logo } from "../../components/brand/Logo";
import { useCountry } from "../../lib/country-context";
import { countries } from "../../lib/countries";
import { useAuth } from "../../lib/auth-context";
import { categories as industries } from "./landing.content";

function loginTarget(target: string) {
  return `/login?redirect=${encodeURIComponent(target)}`;
}

function registerTarget(target: string) {
  return `/register?redirect=${encodeURIComponent(target)}`;
}

function closeOpenDropdowns(header: HTMLElement | null) {
  header
    ?.querySelectorAll<HTMLDetailsElement>("details[open]")
    .forEach((detail) => detail.removeAttribute("open"));
}

export function Navbar() {
  const { countryCode, setCountryCode } = useCountry();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = `${location.pathname}${location.search}`;
  const createHref = user
    ? "/organizer/events/new"
    : loginTarget("/organizer/events/new");

  function handleDropdownItemClick(
    event: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
  ) {
    event.currentTarget.closest("details")?.removeAttribute("open");
  }

  return (
    <header
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          closeOpenDropdowns(event.currentTarget);
        }
      }}
      className="sticky top-0 z-50 border-b border-white/10 bg-navy/95 text-white backdrop-blur-xl"
    >
      <nav
        className="shell flex min-h-[72px] flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2 xl:flex-nowrap xl:py-0"
        aria-label="Main navigation"
      >
        <div className="flex flex-wrap items-center gap-4 lg:gap-6">
          <Logo variant="full" theme="dark" size="md" link />
          <span
            className="hidden h-7 w-px bg-white/25 sm:inline-block"
            aria-hidden="true"
          />
          <div className="flex flex-wrap items-center gap-4 lg:gap-5">
            <Link className="nav-link" to="/#features">
              Features
            </Link>
            <details className="nav-dropdown">
              <summary>
                Industry <span aria-hidden="true">▾</span>
              </summary>
              <div className="nav-dropdown-panel">
                <Link to="/industries" onClick={handleDropdownItemClick}>
                  All industries
                </Link>
                {industries.slice(0, 6).map((industry) => (
                  <Link
                    key={industry.name}
                    to={`/events?category=${encodeURIComponent(industry.query)}`}
                    onClick={handleDropdownItemClick}
                  >
                    {industry.name}
                  </Link>
                ))}
              </div>
            </details>
            <Link className="nav-link" to="/contact">
              Enterprise
            </Link>
            <Link className="nav-link" to="/events">
              Explore Events
            </Link>
            <Link className="nav-link" to="/pricing">
              Pricing
            </Link>
            <details className="nav-dropdown">
              <summary>
                Help <span aria-hidden="true">▾</span>
              </summary>
              <div className="nav-dropdown-panel">
                <Link to="/help" onClick={handleDropdownItemClick}>
                  Help centre
                </Link>
                <Link to="/contact" onClick={handleDropdownItemClick}>
                  Contact
                </Link>
              </div>
            </details>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 self-stretch lg:flex-nowrap">
          {user ? (
            <>
              <Link className="nav-link" to="/account/bookings">
                My Bookings
              </Link>
              {user.role === "ADMIN" && (
                <Link className="nav-link" to="/admin">
                  Admin Portal
                </Link>
              )}
              <details className="nav-dropdown">
                <summary>
                  Greetings, {user.displayName.split(" ")[0]}{" "}
                  <span aria-hidden="true">▾</span>
                </summary>
                <div className="nav-dropdown-panel nav-account-panel">
                  <Link to="/account" onClick={handleDropdownItemClick}>
                    My account
                  </Link>
                  <Link to="/account/bookings" onClick={handleDropdownItemClick}>
                    My bookings
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link to="/admin" onClick={handleDropdownItemClick}>
                      Admin Portal
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={(event) => {
                      handleDropdownItemClick(event);
                      logout();
                      navigate("/");
                    }}
                  >
                    Sign out
                  </button>
                </div>
              </details>
            </>
          ) : (
            <details className="nav-dropdown">
              <summary>
                Greetings! Sign in <span aria-hidden="true">▾</span>
              </summary>
              <div className="nav-dropdown-panel nav-account-panel">
                <Link
                  to={loginTarget(currentPath)}
                  onClick={handleDropdownItemClick}
                >
                  Sign in
                </Link>
                <Link
                  to={registerTarget(currentPath)}
                  onClick={handleDropdownItemClick}
                >
                  Create account
                </Link>
              </div>
            </details>
          )}

          <Link
            to={createHref}
            className="inline-flex min-h-[44px] items-center gap-2 self-stretch bg-accent px-5 text-sm font-bold text-navy transition hover:bg-accent-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent whitespace-nowrap"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="17" rx="2" />
              <path d="M8 2v4M16 2v4M3 10h18M7 14h6M7 17h4" />
            </svg>
            Create Event
          </Link>

          <label className="country-picker">
            <span className="sr-only">Country</span>
            <span aria-hidden="true">
              {countries.find((country) => country.code === countryCode)?.flag}
            </span>
            <select
              aria-label="Country"
              value={countryCode}
              onChange={(event) => {
                const selected = countries.find(
                  (country) => country.code === event.target.value,
                );
                if (selected) setCountryCode(selected.code);
              }}
            >
              {countries.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </nav>
    </header>
  );
}
