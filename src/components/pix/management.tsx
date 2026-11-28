import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  UsersRound,
  Users,
  HardDrive,
  CreditCard,
  ShieldCheck,
  UserPlus,
  CalendarDays,
  ArrowUpRight,
  BookOpen,
  LifeBuoy,
  Plug,
  Download,
  LockKeyhole,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { configured, request } from "@/lib/api/client";
import { useAuth } from "@/features/auth";
import { canManagePlatform, formatBytes } from "@/lib/validation";
import { Workspace, PageHeading } from "./workspace";
import { EmptyState, ErrorNotice, Loading, Modal, Field } from "./shared";
export type ManagementMode = "team" | "guests" | "subscription" | "storage" | "admin";
interface Member {
  id: string;
  display_name: string;
  email: string;
  role: string;
}
interface Activity {
  id: string;
  event_name: string;
  created_at: string;
  match_count: number;
  download_count: number;
}
interface Storage {
  used_bytes: number;
  limit_bytes: number | null;
  photo_count: number;
}
interface Plan {
  id: string;
  name: string;
  price_minor: number | null;
  currency: string;
  interval: string;
  storage_limit_bytes: number;
  event_limit: number;
}
interface Subscription {
  plans: Plan[];
  current_plan: string | null;
  status: string;
  renewal_date: string | null;
  transactions: {
    id: string;
    amount_minor: number;
    currency: string;
    status: string;
    created_at: string;
  }[];
}
interface Admin {
  total_users: number;
  total_events: number;
  total_photos: number;
  total_studios: number;
}
const titles: Record<
  ManagementMode,
  { title: string; subtitle: string; empty: string; text: string }
> = {
  team: {
    title: "Good work. Great company.",
    subtitle: "The people behind your studio’s stories.",
    empty: "Your team starts with you",
    text: "Invite your collaborators when your studio is connected.",
  },
  guests: {
    title: "Moments finding their people",
    subtitle: "Guest connections, searches and downloads.",
    empty: "The connections are yet to come",
    text: "Consented guest activity will appear here for your events.",
  },
  subscription: {
    title: "Room for your next chapter",
    subtitle: "Your plan, billing and verified transactions.",
    empty: "Your plans are not connected",
    text: "Plan details and pricing come from your configured billing service.",
  },
  storage: {
    title: "A safe place for every moment",
    subtitle: "Original files, private storage and retention.",
    empty: "Your storage isn’t connected yet",
    text: "Actual storage usage appears after your external service is connected.",
  },
  admin: {
    title: "Platform overview",
    subtitle: "Photographers, studios and system-wide activity.",
    empty: "Administrator access required",
    text: "Platform access must be verified by your external service.",
  },
};
export function ManagementPage({ mode }: { mode: ManagementMode }) {
  const { user } = useAuth();
  const [invite, setInvite] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [billing, setBilling] = useState("monthly");
  const client = useQueryClient();
  const allowed = mode !== "admin" || canManagePlatform(user?.role);
  const result = useQuery({
    queryKey: [mode],
    queryFn: () =>
      request<unknown>(
        {
          team: "/team",
          guests: "/guest-activity",
          storage: "/storage",
          subscription: "/subscriptions",
          admin: "/admin/overview",
        }[mode],
      ),
    enabled: configured && Boolean(user) && allowed,
    retry: false,
  });
  const info = titles[mode];
  const icon =
    mode === "team" ? (
      <UsersRound />
    ) : mode === "guests" ? (
      <Users />
    ) : mode === "storage" ? (
      <HardDrive />
    ) : mode === "subscription" ? (
      <CreditCard />
    ) : (
      <ShieldCheck />
    );
  async function sendInvite(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const f = new FormData(e.currentTarget);
      await request("/team/invitations", {
        method: "POST",
        body: JSON.stringify({ email: f.get("email"), role: "event_manager" }),
      });
      await client.invalidateQueries({ queryKey: ["team"] });
      setInvite(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to invite member.");
    } finally {
      setBusy(false);
    }
  }
  const members =
    mode === "team" ? (result.data as { items: Member[] } | undefined)?.items : undefined;
  const activity =
    mode === "guests" ? (result.data as { items: Activity[] } | undefined)?.items : undefined;
  const storage = mode === "storage" ? (result.data as Storage | undefined) : undefined;
  const subscription =
    mode === "subscription" ? (result.data as Subscription | undefined) : undefined;
  const admin = mode === "admin" ? (result.data as Admin | undefined) : undefined;
  return (
    <Workspace
      title={mode === "guests" ? "Guest Activity" : mode.charAt(0).toUpperCase() + mode.slice(1)}
    >
      <PageHeading
        title={info.title}
        subtitle={info.subtitle}
        action={
          mode === "team" ? (
            <Button onClick={() => setInvite(true)}>
              <UserPlus />
              Invite member
            </Button>
          ) : undefined
        }
      />
      {result.error && <ErrorNotice message={result.error.message} />}{" "}
      {result.isFetching ? (
        <Loading />
      ) : !result.data || !allowed ? (
        <div className="event-empty">
          <EmptyState title={info.empty} text={info.text} icon={icon} />
        </div>
      ) : (
        <>
          {members && (
            <section className="content-section">
              {members.length ? (
                members.map((m) => (
                  <div className="upload-row" key={m.id}>
                    <UsersRound />
                    <div>
                      <strong>{m.display_name}</strong>
                      <p>{m.email}</p>
                    </div>
                    <span className="status-tag">{m.role}</span>
                  </div>
                ))
              ) : (
                <EmptyState
                  title="No collaborators yet"
                  text="Invite an event manager to join your studio."
                />
              )}
            </section>
          )}
          {activity && (
            <section className="content-section">
              {activity.length ? (
                activity.map((a) => (
                  <div className="upload-row" key={a.id}>
                    <Users />
                    <div>
                      <strong>{a.event_name}</strong>
                      <p>
                        {a.created_at} · {a.match_count} matched photos
                      </p>
                    </div>
                    <span>{a.download_count} downloads</span>
                  </div>
                ))
              ) : (
                <EmptyState
                  title="No guest activity yet"
                  text="Share an event QR to welcome guests."
                />
              )}
            </section>
          )}
          {storage && (
            <>
              <div className="metrics">
                <div className="metric">
                  <div className="metric-top">
                    Storage used
                    <HardDrive size={18} />
                  </div>
                  <div className="metric-value">{formatBytes(storage.used_bytes)}</div>
                </div>
                <div className="metric">
                  <div className="metric-top">Plan allowance</div>
                  <div className="metric-value">
                    {storage.limit_bytes === null ? "Not set" : formatBytes(storage.limit_bytes)}
                  </div>
                </div>
                <div className="metric">
                  <div className="metric-top">Photographs</div>
                  <div className="metric-value">{storage.photo_count.toLocaleString()}</div>
                </div>
              </div>
              <ErrorNotice message="Retention and deletion are enforced by your external service. No files are deleted automatically from this page." />
            </>
          )}
          {subscription && (
            <>
              <section className="content-section">
                <h2>{subscription.current_plan ?? "No active plan"}</h2>
                <p>
                  {subscription.status}
                  {subscription.renewal_date ? ` · Renews ${subscription.renewal_date}` : ""}
                </p>
                <div className="form-actions">
                  <Button
                    variant={billing === "monthly" ? "default" : "outline"}
                    onClick={() => setBilling("monthly")}
                  >
                    Monthly
                  </Button>
                  <Button
                    variant={billing === "annual" ? "default" : "outline"}
                    onClick={() => setBilling("annual")}
                  >
                    Annual
                  </Button>
                </div>
                <div className="event-grid">
                  {subscription.plans
                    .filter((p) => p.interval === billing)
                    .map((plan) => (
                      <div className="help-item" key={plan.id}>
                        <CreditCard />
                        <h3>{plan.name}</h3>
                        <p>
                          {plan.price_minor === null
                            ? "Pricing not configured"
                            : new Intl.NumberFormat("en", {
                                style: "currency",
                                currency: plan.currency,
                              }).format(plan.price_minor / 100)}
                        </p>
                        <p>
                          {plan.event_limit} events · {formatBytes(plan.storage_limit_bytes)}{" "}
                          storage
                        </p>
                        <Button
                          variant="outline"
                          onClick={async () => {
                            try {
                              const data = await request<{ checkout_url: string }>(
                                "/subscriptions/checkout",
                                { method: "POST", body: JSON.stringify({ plan_id: plan.id }) },
                              );
                              if (!data.checkout_url.startsWith("https://"))
                                throw new Error("Invalid checkout address.");
                              window.location.assign(data.checkout_url);
                            } catch (err) {
                              setError(err instanceof Error ? err.message : "Billing unavailable.");
                            }
                          }}
                        >
                          Choose plan
                          <ArrowUpRight />
                        </Button>
                      </div>
                    ))}
                </div>
              </section>
              <section className="content-section">
                <h2>Transaction history</h2>
                {subscription.transactions.length ? (
                  subscription.transactions.map((t) => (
                    <div className="upload-row" key={t.id}>
                      <CreditCard />
                      <div>
                        <strong>{t.created_at}</strong>
                        <p>{t.status}</p>
                      </div>
                      <span>
                        {new Intl.NumberFormat("en", {
                          style: "currency",
                          currency: t.currency,
                        }).format(t.amount_minor / 100)}
                      </span>
                    </div>
                  ))
                ) : (
                  <EmptyState
                    title="No transactions"
                    text="Only verified payment records appear here."
                  />
                )}
              </section>
            </>
          )}
          {admin && (
            <div className="metrics">
              {[
                { label: "Users", value: admin.total_users },
                { label: "Studios", value: admin.total_studios },
                { label: "Events", value: admin.total_events },
                { label: "Photographs", value: admin.total_photos },
              ].map((m) => (
                <div className="metric" key={m.label}>
                  <div className="metric-top">{m.label}</div>
                  <div className="metric-value">{m.value.toLocaleString()}</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
      {error && <ErrorNotice message={error} />}
      <Modal
        open={invite}
        onClose={() => setInvite(false)}
        title="Invite an event manager"
        description="Collaborate on assigned events without platform access."
      >
        <form onSubmit={sendInvite} className="form-stack">
          <Field label="Email address">
            <input
              type="email"
              required
              name="email"
              className="pix-input"
              placeholder="colleague@yourstudio.com"
            />
          </Field>
          <ErrorNotice message="Event manager permissions must be assigned and verified by the external API." />
          {error && <ErrorNotice message={error} />}
          <div className="form-actions">
            <Button variant="outline" type="button" onClick={() => setInvite(false)}>
              Cancel
            </Button>
            <Button disabled={busy}>{busy ? "Sending…" : "Send invitation"}</Button>
          </div>
        </form>
      </Modal>
    </Workspace>
  );
}
export function HelpPage() {
  return (
    <Workspace title="Help & Support">
      <PageHeading
        title="A little guidance goes a long way"
        subtitle="Your studio, supported at every step."
      />
      <div className="help-links">
        <div className="help-item">
          <Plug />
          <h3>Connect your workspace</h3>
          <p>Your independently hosted API powers sign-in, events and private galleries.</p>
          <Button variant="link" asChild>
            <Link to="/settings">
              Connection settings
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
        <div className="help-item">
          <LockKeyhole />
          <h3>Privacy comes first</h3>
          <p>
            Selfie searches require explicit biometric consent. Matching is confined to a single
            event. Guests can withdraw consent.
          </p>
        </div>
        <div className="help-item">
          <LifeBuoy />
          <h3>Your studio administrator</h3>
          <p>
            For access, billing or gallery questions, contact your studio’s designated
            administrator.
          </p>
        </div>
      </div>
      <section className="content-section">
        <h2>Service status</h2>
        <div className="connection-summary">
          <ShieldCheck />
          <div>
            <strong>External photography service</strong>
            <p>
              {configured
                ? "Address configured. Use connection settings to test availability."
                : "Not connected. Sign-in, uploads and matching are not available yet."}
            </p>
          </div>
          <span className="status-tag">{configured ? "Configured" : "Setup required"}</span>
        </div>
      </section>
    </Workspace>
  );
}
