import { useState } from "react";
import { Navigate, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { useAdminSession } from "@/lib/admin/AdminSession";
import { Spinner } from "./feedback";

const inputClass =
  "mt-2 h-auto w-full rounded-lg border-line bg-obsidian px-3 py-2.5 text-sm text-ink placeholder:text-ink-soft/40 focus-visible:border-amber/60 focus-visible:ring-0 focus-visible:ring-offset-0";
const labelClass = "font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft";

export default function AdminLoginForm() {
  const { status, setupRequired, login, setup, error, refresh } = useAdminSession();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "", confirm: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [reveal, setReveal] = useState(false);

  const isSetup = Boolean(setupRequired);

  if (status === "authenticated") return <Navigate to="/admin/dashboard" replace />;

  const submit = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!form.username.trim()) errors.username = "Enter the admin username.";
    if (!form.password) errors.password = "Enter the password.";
    if (isSetup && form.password !== form.confirm) errors.confirm = "The passwords do not match.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setBusy(true);
    setMessage("");
    try {
      if (isSetup) await setup(form.username.trim(), form.password);
      else await login(form.username.trim(), form.password);
      navigate({ to: "/admin/dashboard", replace: true });
    } catch (loginError) {
      setMessage(loginError.message || "Sign-in failed. Check your credentials and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian text-ink">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden border-r border-line px-10 py-12 lg:flex">
          <div className="blueprint pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-md border border-amber/30 bg-obsidian font-display text-sm font-bold text-amber">
                IA
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink">
                isaiah.dev
              </span>
            </div>
          </div>
          <div className="relative max-w-[36ch]">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">
              Content control room
            </p>
            <h1 className="mt-4 font-display text-[clamp(1.9rem,3.4vw,2.7rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
              Publish the work, not the busywork.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              Projects, services and certificates — edited, previewed and published from one
              deliberate interface, against the same content API the public site reads.
            </p>
          </div>
          <p className="relative font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink-soft/50">
            Private area · authenticated access only
          </p>
        </section>

        <section className="flex items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex items-center gap-2.5 lg:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-md border border-amber/30 bg-obsidian font-display text-sm font-bold text-amber">
                IA
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink">
                isaiah.dev
              </span>
            </div>

            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">
              {isSetup ? "First-time setup" : "Admin access"}
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em]">
              {isSetup ? "Create the admin account" : "Sign in to the dashboard"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {isSetup
                ? "No admin exists yet. Create the first account — the API stores the credential and starts your session."
                : "Use your existing admin credentials. The session is held in the API's HttpOnly cookie."}
            </p>

            {status === "loading" && (
              <div className="mt-6">
                <Spinner label="Checking the admin service…" />
              </div>
            )}

            {status === "error" && (
              <div className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-200">
                <p>{error || "The admin service is unreachable."}</p>
                <button
                  type="button"
                  onClick={refresh}
                  className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-red-100 underline underline-offset-4"
                >
                  Try again
                </button>
              </div>
            )}

            {status !== "loading" && (
              <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="admin-username" className={labelClass}>
                    Username
                  </label>
                  <input
                    id="admin-username"
                    name="username"
                    autoComplete="username"
                    value={form.username}
                    onChange={(event) => {
                      setForm({ ...form, username: event.target.value });
                      setFieldErrors((current) => ({ ...current, username: undefined }));
                    }}
                    aria-invalid={Boolean(fieldErrors.username)}
                    className={inputClass}
                    placeholder="admin"
                  />
                  {fieldErrors.username && (
                    <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-red-300" role="alert">
                      {fieldErrors.username}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="admin-password" className={labelClass}>
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      name="password"
                      type={reveal ? "text" : "password"}
                      autoComplete={isSetup ? "new-password" : "current-password"}
                      value={form.password}
                      onChange={(event) => {
                        setForm({ ...form, password: event.target.value });
                        setFieldErrors((current) => ({ ...current, password: undefined }));
                      }}
                      aria-invalid={Boolean(fieldErrors.password)}
                      className={`${inputClass} pr-11`}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setReveal((current) => !current)}
                      aria-label={reveal ? "Hide password" : "Show password"}
                      className="absolute bottom-1 right-1 grid h-9 w-9 place-items-center rounded-md text-ink-soft transition-colors hover:text-gold"
                    >
                      {reveal ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-red-300" role="alert">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                {isSetup && (
                  <div>
                    <label htmlFor="admin-confirm" className={labelClass}>
                      Confirm password
                    </label>
                    <input
                      id="admin-confirm"
                      name="confirm"
                      type={reveal ? "text" : "password"}
                      autoComplete="new-password"
                      value={form.confirm}
                      onChange={(event) => {
                        setForm({ ...form, confirm: event.target.value });
                        setFieldErrors((current) => ({ ...current, confirm: undefined }));
                      }}
                      aria-invalid={Boolean(fieldErrors.confirm)}
                      className={inputClass}
                      placeholder="••••••••"
                    />
                    {fieldErrors.confirm && (
                      <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-red-300" role="alert">
                        {fieldErrors.confirm}
                      </p>
                    )}
                  </div>
                )}

                {message && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200"
                  >
                    {message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-amber px-5 text-sm font-medium text-obsidian transition-colors hover:bg-gold disabled:opacity-60"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      {isSetup ? "Creating account…" : "Signing in…"}
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      {isSetup ? "Create account and continue" : "Sign in"}
                    </>
                  )}
                </button>
              </form>
            )}

            <p className="mt-6 text-[11px] leading-relaxed text-ink-soft/60">
              Credentials are verified by the portfolio API. Nothing is stored in this browser.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}