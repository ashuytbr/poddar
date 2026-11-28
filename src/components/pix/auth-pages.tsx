import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, configured, request } from "@/lib/api/client";
import { useAuth } from "@/features/auth";
import { Brand, ErrorNotice, Field } from "./shared";
import wedding from "@/assets/poddar-wedding.png.asset.json";
export type AuthMode = "login" | "register" | "forgot-password" | "reset-password" | "verify-email";
const labels: Record<AuthMode, { title: string; text: string; submit: string }> = {
  login: {
    title: "Welcome back.",
    text: "Sign in to the place your stories call home.",
    submit: "Sign in",
  },
  register: {
    title: "Your next chapter starts here.",
    text: "Create your photographer account.",
    submit: "Create account",
  },
  "forgot-password": {
    title: "Let’s get you back in.",
    text: "Enter your email to receive a secure reset link.",
    submit: "Send reset link",
  },
  "reset-password": {
    title: "A fresh start.",
    text: "Choose a new password for your account.",
    submit: "Update password",
  },
  "verify-email": {
    title: "Verify your email.",
    text: "Use the link in your email to confirm your account.",
    submit: "Verify email",
  },
};
export function AuthPage({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [token, setToken] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token") ?? "");
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    try {
      if (mode === "login") {
        await api.login(email, password);
        await refresh();
        await navigate({ to: "/" });
      } else {
        if (mode === "reset-password" && !token)
          throw new Error("This reset link is missing its token. Request a new reset email.");
        if (mode === "verify-email" && !token)
          throw new Error("Open the verification link sent to your email.");
        await request(`/auth/${mode}`, {
          method: "POST",
          body: JSON.stringify(
            mode === "register"
              ? { email, password, display_name: form.get("display_name") }
              : mode === "forgot-password"
                ? { email }
                : mode === "reset-password"
                  ? { token, password }
                  : { token },
          ),
        });
        setSuccess(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to continue.");
    } finally {
      setBusy(false);
    }
  }
  const info = labels[mode];
  return (
    <div className="auth-page">
      <div className="auth-photo">
        <img src={wedding.url} alt="An intimate wedding celebration" />
        <div className="auth-photo-copy">
          <h2>
            For the moments
            <br />
            that matter.
          </h2>
          <p>Thoughtfully captured. Beautifully delivered.</p>
        </div>
      </div>
      <div className="auth-form-side">
        <Link to="/">
          <Brand />
        </Link>
        <div className="auth-form">
          <h1>{info.title}</h1>
          <p className="auth-subtitle">{info.text}</p>
          {!configured && (
            <ErrorNotice message="Your external sign-in service isn’t connected yet. No account will be created until it is configured." />
          )}
          {error && <ErrorNotice message={error} />}{" "}
          {success ? (
            <div className="form-stack">
              <CheckCircle2 size={32} className="text-primary" />
              <p className="auth-subtitle">
                {mode === "register" || mode === "forgot-password"
                  ? "Check your inbox. If eligible, your account will receive an email with the next steps."
                  : mode === "verify-email"
                    ? "Your email is verified. You can sign in now."
                    : "Your password has been updated. Sign in with your new password."}
              </p>
              <Button asChild>
                <Link to="/login">
                  Back to sign in
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="form-stack">
              {mode === "register" && (
                <Field label="Your name">
                  <input
                    className="pix-input"
                    required
                    name="display_name"
                    autoComplete="name"
                    placeholder="Full name"
                  />
                </Field>
              )}
              {["login", "register", "forgot-password"].includes(mode) && (
                <Field label="Email address">
                  <input
                    type="email"
                    className="pix-input"
                    required
                    name="email"
                    autoComplete="email"
                    placeholder="you@yourstudio.com"
                  />
                </Field>
              )}
              {["login", "register", "reset-password"].includes(mode) && (
                <Field label={mode === "reset-password" ? "New password" : "Password"}>
                  <input
                    type="password"
                    required
                    minLength={mode === "login" ? 1 : 12}
                    className="pix-input"
                    name="password"
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    placeholder={mode === "login" ? "Your password" : "At least 12 characters"}
                  />
                </Field>
              )}
              {mode === "login" && (
                <Link to="/forgot-password" className="forgot-link">
                  Forgot password?
                </Link>
              )}
              {mode === "register" && (
                <label className="check-row">
                  <input type="checkbox" required />I agree to the privacy and account terms
                  provided by my studio.
                </label>
              )}
              <div className="form-actions">
                <Button type="submit" disabled={busy}>
                  {busy ? "Please wait…" : info.submit}
                  <ArrowRight />
                </Button>
              </div>
            </form>
          )}
          {mode === "login" ? (
            <p className="auth-links">
              New to PODDAR PIX? <Link to="/register">Create an account</Link>
            </p>
          ) : (
            <p className="auth-links">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          )}
        </div>
        <div className="auth-footer">
          <ShieldCheck size={13} className="inline mr-1" />
          Your moments, kept private.
        </div>
      </div>
    </div>
  );
}
