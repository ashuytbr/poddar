import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Plug, Save, ShieldCheck, RefreshCw, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiBase, configured, request } from "@/lib/api/client";
import { useAuth } from "@/features/auth";
import { canManageStudio } from "@/lib/validation";
import { Workspace, PageHeading } from "./workspace";
import { ErrorNotice, Field } from "./shared";
export function SettingsPage() {
  const { user, refresh } = useAuth();
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const form = new FormData(e.currentTarget);
      await request("/profiles/me", {
        method: "PATCH",
        body: JSON.stringify({ display_name: form.get("name") }),
      });
      await refresh();
      setStatus("Profile saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Workspace title="Settings">
      <PageHeading
        title="Make it your own"
        subtitle="Your account, your preferences, your connections."
      />
      <section className="content-section">
        <h2>External service connection</h2>
        <p>Your independently hosted photography service.</p>
        <div className="settings-form">
          <div className="connection-summary">
            <Plug size={27} />
            <div>
              <strong>Photography API</strong>
              <p>{apiBase || "Not configured"}</p>
            </div>
            <span className="status-tag">
              {configured ? "Address configured" : "Setup required"}
            </span>
          </div>
          {!configured && (
            <ErrorNotice message="Set VITE_API_BASE_URL to your deployed HTTPS API address, then redeploy the frontend. No service is running at the example domain yet." />
          )}
          <div className="form-actions">
            <Button
              variant="outline"
              onClick={async () => {
                setError("");
                setStatus("");
                try {
                  await request("/health");
                  setStatus("Your external API responded successfully.");
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Connection failed.");
                }
              }}
            >
              <RefreshCw />
              Test connection
            </Button>
          </div>
          <div className="connection-summary">
            <ShieldCheck size={22} />
            <div>
              <strong>Private storage & face recognition</strong>
              <p>Managed by your external API. Credentials never enter your browser.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="content-section">
        <h2>Profile</h2>
        <p>Your photographer identity.</p>
        <form onSubmit={save} className="form-stack settings-form">
          <Field label="Display name">
            <input
              className="pix-input"
              name="name"
              defaultValue={user?.display_name}
              placeholder="Your full name"
              required
            />
          </Field>
          <Field label="Email">
            <input
              className="pix-input"
              value={user?.email ?? ""}
              disabled
              placeholder="Sign in to see your email"
            />
          </Field>
          {error && <ErrorNotice message={error} />} {status && <p role="status">{status}</p>}
          <div className="form-actions">
            <Button type="submit" disabled={busy}>
              <Save />
              {busy ? "Saving…" : "Save profile"}
            </Button>
          </div>
        </form>
      </section>
    </Workspace>
  );
}
interface Studio {
  id: string;
  name: string;
  website: string;
  contact_email: string;
  location: string;
}
export function StudioPage() {
  const { user } = useAuth();
  const client = useQueryClient();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const result = useQuery({
    queryKey: ["studios"],
    queryFn: () => request<{ items: Studio[] }>("/studios"),
    enabled: configured && Boolean(user),
    retry: false,
  });
  const studio = result.data?.items[0];
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      if (configured && !canManageStudio(user?.role))
        throw new Error("Only a photographer or platform administrator can manage a studio.");
      const form = new FormData(e.currentTarget);
      await request(studio ? `/studios/${studio.id}` : "/studios", {
        method: studio ? "PATCH" : "POST",
        body: JSON.stringify(Object.fromEntries(form)),
      });
      await client.invalidateQueries({ queryKey: ["studios"] });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save studio.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Workspace title="My Studio">
      <PageHeading
        title="Your studio. Your signature."
        subtitle="Give every gallery a little piece of your identity."
      />
      <section className="content-section">
        <div className="connection-summary">
          <Building2 size={32} />
          <div>
            <strong>{studio?.name ?? "A home for your photography"}</strong>
            <p>{studio?.location ?? "Studio profile"}</p>
          </div>
        </div>
        {result.error && <ErrorNotice message={result.error.message} />}
        <form onSubmit={submit} className="form-stack settings-form" key={studio?.id ?? "new"}>
          <Field label="Studio name">
            <input
              name="name"
              className="pix-input"
              required
              defaultValue={studio?.name}
              placeholder="Your studio’s name"
            />
          </Field>
          <div className="form-grid">
            <Field label="Contact email">
              <input
                type="email"
                name="contact_email"
                className="pix-input"
                required
                defaultValue={studio?.contact_email}
                placeholder="hello@yourstudio.com"
              />
            </Field>
            <Field label="Website">
              <input
                type="url"
                name="website"
                className="pix-input"
                defaultValue={studio?.website}
                placeholder="https://yourstudio.com"
              />
            </Field>
          </div>
          <Field label="Location">
            <input
              name="location"
              className="pix-input"
              defaultValue={studio?.location}
              placeholder="City, country"
            />
          </Field>
          {error && <ErrorNotice message={error} />} {saved && <p role="status">Studio saved.</p>}
          <div className="form-actions">
            <Button disabled={busy} type="submit">
              <Save />
              {busy ? "Saving…" : "Save studio"}
            </Button>
          </div>
        </form>
      </section>
    </Workspace>
  );
}
