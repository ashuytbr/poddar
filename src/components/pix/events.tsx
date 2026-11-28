import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Camera,
  Download,
  Images,
  MapPin,
  Plus,
  QrCode,
  Search,
  Trash2,
  Pencil,
  Copy,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { api, request, configured, type EventRecord } from "@/lib/api/client";
import { useAuth } from "@/features/auth";
import { Workspace, PageHeading } from "./workspace";
import { EmptyState, ErrorNotice, Modal, Field, Loading } from "./shared";
import QRCode from "qrcode";
export function EventForm({
  open,
  onClose,
  event,
}: {
  open: boolean;
  onClose: () => void;
  event?: EventRecord;
}) {
  const client = useQueryClient();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [allowSearch, setAllowSearch] = useState(true);
  const [downloads, setDownloads] = useState(true);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(e.currentTarget);
    try {
      await request(event ? `/events/${event.id}` : "/events", {
        method: event ? "PATCH" : "POST",
        body: JSON.stringify({
          name: form.get("name"),
          event_type: form.get("type"),
          date: form.get("date"),
          location: form.get("location"),
          guest_access_enabled: allowSearch,
          allow_selfie_search: allowSearch,
          allow_downloads: downloads,
          allow_original_downloads: form.get("originals") === "on",
          guest_access_expires_at: form.get("expires") || null,
          retention_days: Number(form.get("retention")) || null,
        }),
      });
      await client.invalidateQueries({ queryKey: ["events"] });
      await client.invalidateQueries({ queryKey: ["overview"] });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save event.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={event ? "Edit event" : "Create an event"}
      description="A new home for unforgettable moments."
    >
      <form onSubmit={submit} className="form-stack">
        {error && <ErrorNotice message={error} />}
        <Field label="Event name">
          <input
            className="pix-input"
            required
            name="name"
            placeholder="e.g. Ananya & Arjun’s wedding"
            defaultValue={event?.name}
            maxLength={160}
          />
        </Field>
        <div className="form-grid">
          <Field label="Event type">
            <select className="pix-input" name="type" defaultValue={event?.event_type ?? "Wedding"}>
              {[
                "Wedding",
                "Engagement",
                "Birthday",
                "Corporate",
                "College",
                "Party",
                "Concert",
                "Private function",
              ].map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </Field>
          <Field label="Event date">
            <input
              className="pix-input"
              type="date"
              required
              name="date"
              defaultValue={event?.date?.slice(0, 10)}
            />
          </Field>
        </div>
        <Field label="Location">
          <input
            className="pix-input"
            name="location"
            placeholder="Venue, city"
            defaultValue={event?.location}
          />
        </Field>
        <div>
          <div className="toggle-row">
            <div>
              Guest selfie search<p>Only consented, event-specific matches</p>
            </div>
            <Switch
              checked={allowSearch}
              onCheckedChange={setAllowSearch}
              aria-label="Allow guest selfie search"
            />
          </div>
          <div className="toggle-row">
            <div>Allow photo downloads</div>
            <Switch
              checked={downloads}
              onCheckedChange={setDownloads}
              aria-label="Allow downloads"
            />
          </div>
        </div>
        <label className="check-row">
          <input type="checkbox" name="originals" disabled={!downloads} />
          Allow original-quality downloads
        </label>
        <div className="form-grid">
          <Field label="Guest access expiration">
            <input className="pix-input" type="datetime-local" name="expires" />
          </Field>
          <Field label="Retention (days, optional)">
            <input
              className="pix-input"
              type="number"
              min="1"
              name="retention"
              placeholder="Use studio policy"
            />
          </Field>
        </div>
        {!configured && (
          <ErrorNotice message="Connect your external API before saving an event. Your form is not saved yet." />
        )}
        <div className="form-actions">
          <Button variant="outline" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : event ? "Save changes" : "Create event"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
export function EventCard({ event }: { event: EventRecord }) {
  const [edit, setEdit] = useState(false);
  const [remove, setRemove] = useState(false);
  const [qr, setQr] = useState(false);
  const [error, setError] = useState("");
  const [qrImage, setQrImage] = useState("");
  const [copied, setCopied] = useState(false);
  const client = useQueryClient();
  async function openQr() {
    setQr(true);
    setError("");
    if (!event.access_url) {
      setError("Generate an event access link through your API before creating a QR code.");
      return;
    }
    setQrImage(await QRCode.toDataURL(event.access_url, { width: 512, margin: 2 }));
  }
  async function downloadQr(format: "png" | "svg") {
    if (!event.access_url) return;
    const url =
      format === "png"
        ? qrImage
        : URL.createObjectURL(
            new Blob([await QRCode.toString(event.access_url, { type: "svg" })], {
              type: "image/svg+xml",
            }),
          );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.name}-qr.${format}`;
    a.click();
    if (format === "svg") URL.revokeObjectURL(url);
  }
  return (
    <article className="event-card">
      {event.cover_url ? (
        <img className="event-cover" src={event.cover_url} alt={event.name} />
      ) : (
        <div className="event-cover">
          <Camera size={28} />
        </div>
      )}
      <div className="event-card-body">
        <h3>{event.name}</h3>
        <div className="event-meta">
          <span>
            <CalendarDays size={11} />
            {event.date.slice(0, 10)}
          </span>
          <span>
            <MapPin size={11} />
            {event.event_type}
          </span>
        </div>
        <div className="event-card-bottom">
          <span>
            {event.photo_count} photos · {event.processed_count} ready
          </span>
          <span className="status-tag">{event.status}</span>
        </div>
        <div className="event-card-actions">
          <Button variant="outline" size="sm" onClick={() => void openQr()}>
            <QrCode />
            Guest QR
          </Button>
          <div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Edit ${event.name}`}
              onClick={() => setEdit(true)}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete ${event.name}`}
              onClick={() => setRemove(true)}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </div>
      <EventForm open={edit} onClose={() => setEdit(false)} event={event} />
      <Modal
        open={remove}
        onClose={() => setRemove(false)}
        title="Delete this event?"
        description={`Permanently remove ${event.name} and revoke guest access.`}
      >
        {error && <ErrorNotice message={error} />}
        <p className="text-muted-foreground">
          This action cannot be undone. Associated photographs and biometric records will be removed
          according to your server’s deletion policy.
        </p>
        <div className="form-actions">
          <Button variant="outline" onClick={() => setRemove(false)}>
            Keep event
          </Button>
          <Button
            variant="destructive"
            onClick={async () => {
              try {
                await request(`/events/${event.id}`, { method: "DELETE" });
                await client.invalidateQueries({ queryKey: ["events"] });
                setRemove(false);
              } catch (err) {
                setError(err instanceof Error ? err.message : "Deletion failed.");
              }
            }}
          >
            Delete event
          </Button>
        </div>
      </Modal>
      <Modal
        open={qr}
        onClose={() => setQr(false)}
        title="Share your event"
        description={event.name}
      >
        {error && <ErrorNotice message={error} />}
        <div className="qr-preview">
          {qrImage && (
            <img src={qrImage} alt={`Guest QR for ${event.name}`} width={220} height={220} />
          )}
          <p className="text-muted-foreground break-all">{event.access_url}</p>
          <div className="form-actions">
            <Button variant="outline" disabled={!qrImage} onClick={() => void downloadQr("png")}>
              <Download />
              PNG
            </Button>
            <Button variant="outline" disabled={!qrImage} onClick={() => void downloadQr("svg")}>
              <Download />
              SVG
            </Button>
            <Button
              disabled={!event.access_url}
              onClick={async () => {
                if (event.access_url) {
                  await navigator.clipboard.writeText(event.access_url);
                  setCopied(true);
                }
              }}
            >
              <Copy />
              {copied ? "Copied" : "Copy link"}
            </Button>
          </div>
        </div>
      </Modal>
    </article>
  );
}
export function EventsPage() {
  const { user } = useAuth();
  const [create, setCreate] = useState(false);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All types");
  const [status, setStatus] = useState("All statuses");
  const [page, setPage] = useState(1);
  const result = useQuery({
    queryKey: ["events"],
    queryFn: api.events,
    enabled: configured && Boolean(user),
    retry: false,
  });
  const items =
    result.data?.items.filter(
      (event) =>
        event.name.toLowerCase().includes(search.toLowerCase()) &&
        (type === "All types" || event.event_type === type) &&
        (status === "All statuses" || event.status === status),
    ) ?? [];
  return (
    <Workspace title="Events">
      <PageHeading
        title="Your events"
        subtitle="Every celebration has a story. Keep yours together."
        action={
          <Button onClick={() => setCreate(true)}>
            <Plus />
            Create event
          </Button>
        }
      />
      <div className="toolbar">
        <div className="search-field">
          <Search size={16} />
          <input
            className="pix-input"
            aria-label="Search events"
            placeholder="Search events…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="filter-controls">
          <select
            className="pix-input"
            aria-label="Event type"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
          >
            {[
              "All types",
              "Wedding",
              "Engagement",
              "Birthday",
              "Corporate",
              "College",
              "Party",
              "Concert",
              "Private function",
            ].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <select
            className="pix-input"
            aria-label="Event status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            {["All statuses", "active", "processing", "archived", "expired"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
      </div>
      {result.error && <ErrorNotice message={result.error.message} />}{" "}
      {result.isFetching ? (
        <Loading />
      ) : items.length ? (
        <>
          <div className="event-grid">
            {items.slice((page - 1) * 9, page * 9).map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
          <div className="form-actions">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous page"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft />
            </Button>
            <span>
              Page {page} of {Math.ceil(items.length / 9)}
            </span>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next page"
              disabled={page * 9 >= items.length}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </>
      ) : (
        <div className="event-empty">
          <EmptyState
            title={
              search || type !== "All types" || status !== "All statuses"
                ? "No events found"
                : "The next story is yours"
            }
            text={
              search
                ? "Try another name or change your filters."
                : "Your events will appear here when your workspace is connected."
            }
            icon={<Images />}
            action={
              <Button variant="outline" onClick={() => setCreate(true)}>
                <Plus />
                Create event
              </Button>
            }
          />
        </div>
      )}
      <EventForm open={create} onClose={() => setCreate(false)} />
    </Workspace>
  );
}
