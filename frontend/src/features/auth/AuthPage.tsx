import { FormEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Logo } from "../../components/brand/Logo";
import { ApiError, api } from "../../lib/api";
import { type AuthUser, useAuth } from "../../lib/auth-context";

type AuthResponse = { data: { token: string; user: AuthUser } };

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const redirect = searchParams.get("redirect");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const payload =
      mode === "register"
        ? {
            displayName: String(form.get("displayName")),
            email: String(form.get("email")),
            password: String(form.get("password")),
          }
        : {
            email: String(form.get("email")),
            password: String(form.get("password")),
          };
    try {
      const response = await api<AuthResponse>(
        `/api/auth/${mode === "login" ? "login" : "register"}`,
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
      );
      login(response.data.token, response.data.user);
      if (redirect && redirect.startsWith("/")) {
        navigate(redirect);
      } else {
        navigate(response.data.user.role === "ADMIN" ? "/admin" : "/account");
      }
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "Unable to reach the service",
      );
    } finally {
      setBusy(false);
    }
  }

  const registration = mode === "register";
  const switchAuthHref = `${registration ? "/login" : "/register"}${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`;

  return (
    <section className="grid min-h-[calc(100vh-5rem)] lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-navy px-12 py-16 text-white lg:flex">
        <div>
          <h2 className="mt-5 max-w-lg font-display text-5xl font-extrabold leading-[1.05] tracking-[-0.04em]">
            Bring people together without the busywork.
          </h2>
        </div>
        <p className="max-w-md text-base leading-7 text-white/70">
          Real event discovery, secure ticket booking and one organized
          workspace for every attendee.
        </p>
      </div>
      <div className="mx-auto flex w-full max-w-md items-center px-6 py-12">
        <div className="w-full">
          <Logo variant="full" theme="light" size="md" link />
          <p className="eyebrow">
            {registration ? "Create an account" : "Welcome back"}
          </p>
          <h1 className="page-title">
            {registration
              ? "Start with a seat at the table."
              : "Sign in to continue."}
          </h1>
          <form className="form-stack" onSubmit={submit}>
            {registration && (
              <label>
                Full name
                <input
                  name="displayName"
                  required
                  minLength={2}
                  autoComplete="name"
                />
              </label>
            )}
            <label>
              Email address
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              Password
              <span className="relative block">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={12}
                  autoComplete={
                    registration ? "new-password" : "current-password"
                  }
                  className="pr-20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-bold text-navy"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </span>
            </label>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button className="button-primary" disabled={busy} type="submit">
              {busy
                ? "Please wait…"
                : registration
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>
          <p className="mt-6 text-sm text-slate-600">
            {registration ? "Already have an account?" : "New here?"}{" "}
            <Link className="text-link" to={switchAuthHref}>
              {registration ? "Sign in" : "Create an account"}
            </Link>
          </p>
          {!registration && (
            <p className="mt-4 text-sm text-slate-500" role="note">
              Password reset is not available in this application.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
