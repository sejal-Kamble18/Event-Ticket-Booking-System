import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Logo } from "../../components/brand/Logo";
import { Button, ButtonAction } from "../../components/ui/Button";
import { useCountry } from "../../lib/country-context";
import { countries } from "../../lib/countries";
import { useAuth } from "../../lib/auth-context";
import { categories as industries } from "./landing.content";

function loginTarget(target: string) {
  return `/login?redirect=${encodeURIComponent(target)}`;
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { countryCode, setCountryCode } = useCountry();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const createHref = user
    ? "/organizer/events/new"
    : loginTarget("/organizer/events/new");
  const close = () => setOpen(false);

  function countryPicker() {
    return (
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
              {country.flag} {country.name}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <header
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
      className="sticky top-0 z-50 border-b border-white/10 bg-navy/95 text-white backdrop-blur-xl"
    >
      <nav
        className="shell flex h-20 items-center justify-between gap-4 lg:h-[84px]"
        aria-label="Main navigation"
      >
        <Logo variant="full" theme="dark" size="md" link />
        <div className="hidden flex-1 items-center justify-center gap-5 xl:flex">
          <Link className="nav-link" to="/#features">
            Features
          </Link>
          <details className="nav-dropdown">
            <summary>
              Industry <span aria-hidden="true">⌄</span>
            </summary>
            <div className="nav-dropdown-panel">
              <Link to="/industries">All industries</Link>
              {industries.slice(0, 6).map((industry) => (
                <Link
                  key={industry.name}
                  to={`/events?category=${encodeURIComponent(industry.query)}`}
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
              Help <span aria-hidden="true">⌄</span>
            </summary>
            <div className="nav-dropdown-panel">
              <Link to="/help">Help centre</Link>
              <Link to="/contact">Contact</Link>
            </div>
          </details>
        </div>
        <div className="hidden items-center gap-3 xl:flex">
          {countryPicker()}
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
                  <span aria-hidden="true">⌄</span>
                </summary>
                <div className="nav-dropdown-panel nav-account-panel">
                  <Link to="/account">My account</Link>
                  <Link to="/account/bookings">My bookings</Link>
                  <button
                    type="button"
                    onClick={() => {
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
            <Link
              className="nav-link"
              to={loginTarget(`${location.pathname}${location.search}`)}
            >
              Sign In
            </Link>
          )}
          <Button to={createHref} className="whitespace-nowrap px-4 py-2.5">
            Create Event
          </Button>
        </div>
        <ButtonAction
          variant="ghost"
          className="xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </ButtonAction>
      </nav>
      {open && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-navy px-5 py-5 xl:hidden"
        >
          <div className="mb-3 border-b border-white/10 pb-4">
            <Logo variant="full" theme="dark" size="sm" link />
          </div>
          <div className="grid gap-1">
            <Link onClick={close} to="/#features" className="mobile-nav-link">
              Features
            </Link>
            <Link onClick={close} to="/industries" className="mobile-nav-link">
              Industry
            </Link>
            <Link onClick={close} to="/contact" className="mobile-nav-link">
              Enterprise
            </Link>
            <Link onClick={close} to="/events" className="mobile-nav-link">
              Explore Events
            </Link>
            <Link onClick={close} to="/pricing" className="mobile-nav-link">
              Pricing
            </Link>
            <Link onClick={close} to="/help" className="mobile-nav-link">
              Help centre
            </Link>
            {countryPicker()}
            {user ? (
              <>
                <Link
                  onClick={close}
                  to="/account/bookings"
                  className="mobile-nav-link"
                >
                  Greetings, {user.displayName} · My bookings
                </Link>
                {user.role === "ADMIN" && (
                  <Link onClick={close} to="/admin" className="mobile-nav-link">
                    Admin Portal
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    close();
                    navigate("/");
                  }}
                  className="mobile-nav-link text-left"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                onClick={close}
                to={loginTarget(`${location.pathname}${location.search}`)}
                className="mobile-nav-link"
              >
                Sign In
              </Link>
            )}
            <Button onClick={close} to={createHref} className="mt-2">
              Create Event
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
