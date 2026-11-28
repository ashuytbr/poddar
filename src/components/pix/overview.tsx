import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Plus,
  ArrowUpRight,
  Images,
  ScanFace,
  Users,
  Camera,
  Sparkles,
  ArrowRight,
  Upload,
  Building2,
  Clock3,
  CircleDashed,
  HardDrive,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, configured } from "@/lib/api/client";
import { useAuth } from "@/features/auth";
import { PageHeading, Workspace } from "./workspace";
import { EmptyState, ErrorNotice } from "./shared";
import { EventForm, EventCard } from "./events";
import wedding from "@/assets/poddar-wedding.png.asset.json";
export function OverviewPage() {
  const { user } = useAuth();
  const [create, setCreate] = useState(false);
  const overview = useQuery({
    queryKey: ["overview"],
    queryFn: api.overview,
    enabled: configured && Boolean(user),
    retry: false,
  });
  const events = useQuery({
    queryKey: ["events"],
    queryFn: api.events,
    enabled: configured && Boolean(user),
    retry: false,
  });
  const data = overview.data;
  const metrics = [
    { label: "Total events", value: data?.total_events, icon: Images },
    { label: "Photographs uploaded", value: data?.total_photos, icon: Camera },
    { label: "Faces recognized", value: data?.total_faces, icon: ScanFace },
    { label: "Guest connections", value: data?.total_guest_sessions, icon: Users },
  ];
  return (
    <Workspace>
      <PageHeading
        title={
          user?.display_name
            ? `Welcome back, ${user.display_name.split(" ")[0]}`
            : "Welcome to your workspace"
        }
        subtitle="Great moments deserve a beautiful home."
        action={
          <Button onClick={() => setCreate(true)}>
            <Plus size={15} />
            Create event
          </Button>
        }
      />
      <section className="welcome-panel">
        <img
          src={wedding.url}
          alt="Bride and groom celebrating at a flower-filled wedding ceremony"
        />
        <div className="welcome-copy">
          <div className="welcome-kicker">
            <Sparkles size={12} />
            THE MOMENT IS JUST THE BEGINNING
          </div>
          <h2>
            Every moment.
            <br />
            Beautifully connected.
          </h2>
          <p>A new chapter for your photography studio.</p>
          <Button asChild variant="secondary">
            <Link to="/studio">
              Make it yours <ArrowUpRight size={13} />
            </Link>
          </Button>
        </div>
        <span className="welcome-caption">
          <Camera size={11} />
          For the moments that matter
        </span>
      </section>
      {overview.error && <ErrorNotice message={overview.error.message} />}
      <div className="metrics">
        {metrics.map((item) => (
          <div className="metric" key={item.label}>
            <div className="metric-top">
              <span>{item.label}</span>
              <div className="metric-icon">
                <item.icon size={15} />
              </div>
            </div>
            <div className="metric-value">{item.value?.toLocaleString() ?? "—"}</div>
            <div className="metric-note">
              {configured ? "Across your workspace" : "Waiting for your first connection"}
            </div>
          </div>
        ))}
      </div>
      <div className="overview-grid">
        <div>
          <section>
            <div className="section-heading">
              <div>
                <h2>
                  Recent events <span className="section-count">{events.data?.total ?? "—"}</span>
                </h2>
                <p>Your stories, all in one place.</p>
              </div>
              <Link to="/events">
                View all events
                <ArrowRight size={12} />
              </Link>
            </div>
            {events.error ? (
              <ErrorNotice message={events.error.message} />
            ) : events.data?.items.length ? (
              <div className="event-grid">
                {events.data.items.slice(0, 3).map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <div className="event-empty">
                <EmptyState
                  title="Your first story starts here"
                  text="A wedding, a celebration, a moment worth keeping."
                  icon={<Images size={24} />}
                  action={
                    <Button variant="outline" onClick={() => setCreate(true)}>
                      <Plus size={12} />
                      Create your first event
                    </Button>
                  }
                />
              </div>
            )}
          </section>
          <section className="getting-started">
            <div className="section-heading">
              <div>
                <h2>A little setup. Endless possibilities.</h2>
                <p>Let’s make this workspace your own.</p>
              </div>
            </div>
            <div className="steps">
              {[
                {
                  number: "01",
                  title: "Set up your studio",
                  text: "Your name. Your identity.",
                  icon: Building2,
                  to: "/studio",
                },
                {
                  number: "02",
                  title: "Create an event",
                  text: "Give your next story a home.",
                  icon: CalendarDays,
                  to: "/events",
                },
                {
                  number: "03",
                  title: "Add your photographs",
                  text: "Bring the moments together.",
                  icon: Upload,
                  to: "/uploads",
                },
              ].map((step) => (
                <Link key={step.number} to={step.to} className="step">
                  <div className="step-number">
                    <span>{step.number}</span>
                    <ArrowUpRight size={13} />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </Link>
              ))}
            </div>
          </section>
        </div>
        <aside className="overview-aside">
          <section className="activity-panel">
            <div className="panel-title">
              <h3>Photo processing</h3>
              <span className="status-tag">
                {configured ? "Awaiting uploads" : "Not connected"}
              </span>
            </div>
            <div className="processing-empty">
              <CircleDashed size={23} />
              <span>No photos in the queue</span>
            </div>
            <div className="processing-info">
              <span>In progress</span>
              <strong>—</strong>
            </div>
            <div className="processing-info">
              <span>Ready for guests</span>
              <strong>—</strong>
            </div>
          </section>
          <section className="activity-panel">
            <div className="panel-title">
              <h3>Your storage</h3>
              <HardDrive size={15} />
            </div>
            <div className="storage-text">
              <strong>{data ? (data.storage_bytes / 1024 ** 3).toFixed(1) : "—"}</strong>
              <span>GB used</span>
            </div>
            <div className="storage-bar" />
            <div className="storage-caption">
              <span>Original moments, safely kept</span>
            </div>
            <Link to="/storage" className="storage-link">
              Manage storage
              <ArrowUpRight size={13} />
            </Link>
          </section>
          <section className="activity-feed">
            <h3>Latest activity</h3>
            <div className="activity-placeholder">
              <Clock3 size={20} />
              <div>
                No activity yet<p>Your studio’s story will unfold here.</p>
              </div>
            </div>
          </section>
        </aside>
      </div>
      <EventForm open={create} onClose={() => setCreate(false)} />
    </Workspace>
  );
}
