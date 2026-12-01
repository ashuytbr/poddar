import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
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
  RefreshCw,
  Printer,
} from "lucide-react";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/features/auth";
import {
  BUCKET,
  eventStatus,
  fileExtension,
  guestLink,
  listEvents,
  newAccessToken,
  type EventRecord,
} from "@/lib/pix-data";
import { validatePhoto } from "@/lib/validation";
import { Workspace, PageHeading } from "./workspace";
import { EmptyState, ErrorNotice, Modal, Field, Loading } from "./shared";

const EVENT_TYPES = [
  "Wedding",
  "Engagement",
  "Birthday",
  "Corporate",
  "College",
  "Party",
  "Concert",
  "Private function",
];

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
  const { user } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [guestAccess, setGuestAccess] = useState(event?.guest_access_enabled ?? true);
  const [allowSearch, setAllowSearch] = useState(event?.allow_selfie_search ?? true);
  const [downloads, setDownloads] = useState(event?.allow_downloads ?? true);
  const canSave = event ? Boolean(user) : Boolean(user?.ownsStudio && user.studioId);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const cover = form.get("cover");
    try {
      const expires = String(form.get("expires") ?? "");
      const retention = Number(form.get("retention"));
      const values = {
        name: String(form.get("name") ?? "").trim(),
        event_type: String(form.get("type") ?? "Wedding"),
        event_date: String(form.get("date") ?? ""),
        location: String(form.get("location") ?? "").trim(),
        guest_access_enabled: guestAccess,
        allow_selfie_search: allowSearch,
        allow_downloads: downloads,
        guest_access_expires_at: expires ? new Date(expires).toISOString() : null,
        retention_days: retention > 0 ? retention : null,
        match_max_distance: Number(form.get("strictness")) || 0.5,
      };
      let id = event?.id;
      if (id) {
        const { error: failed } = await supabase.from("events").update(values).eq("id", id);
        if (failed) throw new Error(failed.message);
      } else {
        if (!user?.studioId) throw new Error("Set up your studio before creating an event.");
        const { data, error: failed } = await supabase
          .from("events")
          .insert({ ...values, studio_id: user.studioId })
          .select("id")
          .single();
        if (failed) throw new Error(failed.message);
        id = data.id;
      }
      if (cover instanceof File && cover.size > 0) {
        const invalid = validatePhoto(cover);
        if (invalid) throw new Error(`Cover photo: ${invalid}`);
        const path = `${id}/cover-${crypto.randomUUID()}.${fileExtension(cover)}`;
        const uploaded = await supabase.storage
          .from(BUCKET)
          .upload(path, cover, { contentType: cover.type });
        if (uploaded.error) throw new Error(uploaded.error.message);
        const { error: failed } = await supabase.from("events").update({ cover_path: path }).eq("id", id);
        if (failed) throw new Error(failed.message);
        if (event?.cover_path) await supabase.storage.from(BUCKET).remove([event.cover_path]);
      }
      await client.invalidateQueries({ queryKey: ["events"] });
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
      {!canSave ? (
        <div className="form-stack">
          <ErrorNotice
            message={
              user?.role === "event_manager"
                ? "Only the studio owner can create events."
                : "Set up your studio first, then create your event."
            }
          />
          {user?.role !== "event_manager" && (
            <Button asChild>
              <Link to="/studio" onClick={onClose}>
                Set up my studio
              </Link>
            </Button>
          )}
        </div>
      ) : (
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
                {EVENT_TYPES.map((type) => (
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
                defaultValue={event?.event_date}
              />
            </Field>
          </div>
          <Field label="Location">
            <input
              className="pix-input"
              name="location"
              placeholder="Venue, city"
              defaultValue={event?.location}
              maxLength={160}
            />
          </Field>
          <Field label="Cover photograph (optional)">
            <input
              className="pix-input"
              type="file"
              name="cover"
              accept="image/jpeg,image/png,image/webp"
            />
          </Field>
          <div>
            <div className="toggle-row">
              <div>
                Guest access<p>Guests can open this event with its QR code</p>
              </div>
              <Switch checked={guestAccess} onCheckedChange={setGuestAccess} aria-label="Guest access" />
            </div>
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
              <Switch checked={downloads} onCheckedChange={setDownloads} aria-label="Allow downloads" />
            </div>
          </div>
          <div className="form-grid">
            <Field label="Guest access ends (optional)">
              <input
                className="pix-input"
                type="datetime-local"
                name="expires"
                defaultValue={
                  event?.guest_access_expires_at
                    ? new Date(
                        new Date(event.guest_access_expires_at).getTime() -
                          new Date().getTimezoneOffset() * 60000,
                      )
                        .toISOString()
                        .slice(0, 16)
                    : ""
                }
              />
            </Field>
            <Field label="Match strictness">
              <select
                className="pix-input"
                name="strictness"
                defaultValue={String(event?.match_max_distance ?? 0.5)}
              >
                <option value="0.4">Strict — fewer, surer matches</option>
                <option value="0.5">Balanced</option>
                <option value="0.6">Relaxed — more matches</option>
              </select>
            </Field>
          </div>
          <Field label="Keep photographs for (days, optional)">
            <input
              className="pix-input"
              type="number"
              min="1"
              name="retention"
              placeholder="No limit"
              defaultValue={event?.retention_days ?? ""}
            />
          </Field>
          <div className="form-actions">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : event ? "Save changes" : "Create event"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export function EventCard({ event }: { event: EventRecord }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const [edit, setEdit] = useState(false);
  const [remove, setRemove] = useState(false);
  const [qr, setQr] = useState(false);
  const [error, setError] = useState("");
  const [qrImage, setQrImage] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const link = guestLink(event);

  async function openQr() {
    setQr(true);
    setCopied(false);
    setQrImage(await QRCode.toDataURL(link, { width: 640, margin: 2 }));
  }
  async function downloadQr(format: "png" | "svg") {
    const url =
      format === "png"
        ? qrImage
        : URL.createObjectURL(
            new Blob([await QRCode.toString(link, { type: "svg", margin: 2 })], { type: "image/svg+xml" }),
          );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.name}-qr.${format}`;
    a.click();
    if (format === "svg") URL.revokeObjectURL(url);
  }
  function printQr() {
    const page = window.open("", "_blank", "width=720,height=900");
    if (!page) return;
    page.document.title = `${event.name} — guest QR`;
    const wrap = page.document.createElement("div");
    wrap.style.cssText = "font-family:sans-serif;text-align:center;padding:48px";
    const title = page.document.createElement("h1");
    title.textContent = event.name;
    const hint = page.document.createElement("p");
    hint.textContent = "Scan to find your photographs";
    const img = page.document.createElement("img");
    img.src = qrImage;
    img.style.cssText = "width:420px;height:420px";
    img.onload = () => page.print();
    const brand = page.document.createElement("p");
    brand.textContent = `${user?.studioName ?? ""} · PODDAR PIX`;
    wrap.append(title, hint, img, brand);
    page.document.body.append(wrap);
  }
  async function regenerate() {
    setBusy(true);
    setError("");
    const { error: failed } = await supabase
      .from("events")
      .update({ access_token: newAccessToken() })
      .eq("id", event.id);
    setBusy(false);
    if (failed) return setError(failed.message);
    setQr(false);
    await client.invalidateQueries({ queryKey: ["events"] });
  }
  async function deleteEvent() {
    setBusy(true);
    setError("");
    try {
      const { data: photos, error: listFailed } = await supabase
        .from("photos")
        .select("storage_path")
        .eq("event_id", event.id);
      if (listFailed) throw new Error(listFailed.message);
      const paths = (photos ?? []).map((p) => p.storage_path);
      if (event.cover_path) paths.push(event.cover_path);
      for (let i = 0; i < paths.length; i += 100) {
        const removed = await supabase.storage.from(BUCKET).remove(paths.slice(i, i + 100));
        if (removed.error) throw new Error(removed.error.message);
      }
      const { error: failed } = await supabase.from("events").delete().eq("id", event.id);
      if (failed) throw new Error(failed.message);
      await client.invalidateQueries({ queryKey: ["events"] });
      setRemove(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Deletion failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="event-card">
      {event.cover_url ? (
        <img className="event-cover" src={event.cover_url} alt={event.name} loading="lazy" />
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
            {event.event_date}
          </span>
          <span>
            <MapPin size={11} />
            {event.location || event.event_type}
          </span>
        </div>
        <div className="event-card-bottom">
          <span>
            {event.photo_count} photos · {event.processed_count} ready · {event.guest_views} guests
          </span>
          <span className="status-tag">{eventStatus(event)}</span>
        </div>
        <div className="event-card-actions">
          <Button variant="outline" size="sm" onClick={() => void openQr()}>
            <QrCode />
            Guest QR
          </Button>
          <div>
            <Button variant="ghost" size="icon" aria-label={`Edit ${event.name}`} onClick={() => setEdit(true)}>
              <Pencil />
            </Button>
            {user?.ownsStudio && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete ${event.name}`}
                onClick={() => setRemove(true)}
              >
                <Trash2 />
              </Button>
            )}
          </div>
        </div>
      </div>
      {edit && <EventForm open onClose={() => setEdit(false)} event={event} />}
      <Modal
        open={remove}
        onClose={() => setRemove(false)}
        title="Delete this event?"
        description={`Permanently remove ${event.name}.`}
      >
        {error && <ErrorNotice message={error} />}
        <p className="text-muted-foreground">
          This deletes the event, its {event.photo_count} photographs, all face data and guest access. It
          cannot be undone.
        </p>
        <div className="form-actions">
          <Button variant="outline" onClick={() => setRemove(false)}>
            Keep event
          </Button>
          <Button variant="destructive" disabled={busy} onClick={() => void deleteEvent()}>
            {busy ? "Deleting…" : "Delete event"}
          </Button>
        </div>
      </Modal>
      <Modal open={qr} onClose={() => setQr(false)} title="Share your event" description={event.name}>
        {error && <ErrorNotice message={error} />}
        {!event.guest_access_enabled && (
          <ErrorNotice message="Guest access is switched off for this event, so this link won’t open yet." />
        )}
        <div className="qr-preview">
          {qrImage && <img src={qrImage} alt={`Guest QR for ${event.name}`} width={220} height={220} />}
          <p className="text-muted-foreground break-all">{link}</p>
          <div className="form-actions">
            <Button variant="outline" disabled={!qrImage} onClick={() => void downloadQr("png")}>
              <Download />
              PNG
            </Button>
            <Button variant="outline" disabled={!qrImage} onClick={() => void downloadQr("svg")}>
              <Download />
              SVG
            </Button>
            <Button variant="outline" disabled={!qrImage} onClick={printQr}>
              <Printer />
              Print
            </Button>
            <Button
              onClick={async () => {
                await navigator.clipboard.writeText(link);
                setCopied(true);
              }}
            >
              <Copy />
              {copied ? "Copied" : "Copy link"}
            </Button>
          </div>
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => void regenerate()}>
            <RefreshCw />
            Replace link (the old QR stops working)
          </Button>
        </div>
      </Modal>
    </article>
  );
}

export function EventsPage() {
  const [create, setCreate] = useState(false);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All types");
  const [status, setStatus] = useState("All statuses");
  const [page, setPage] = useState(1);
  const result = useQuery({ queryKey: ["events"], queryFn: listEvents });
  const items =
    result.data?.filter(
      (event) =>
        event.name.toLowerCase().includes(search.toLowerCase()) &&
        (type === "All types" || event.event_type === type) &&
        (status === "All statuses" || eventStatus(event) === status),
    ) ?? [];
  const filtered = Boolean(search) || type !== "All types" || status !== "All statuses";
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
            {["All types", ...EVENT_TYPES].map((v) => (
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
            {["All statuses", "active", "processing", "private", "expired"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
      </div>
      {result.error && <ErrorNotice message={result.error.message} />}
      {result.isLoading ? (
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
            title={filtered ? "No events found" : "The next story is yours"}
            text={
              filtered
                ? "Try another name or change your filters."
                : "Create your first event to start collecting photographs."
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
      {create && <EventForm open onClose={() => setCreate(false)} />}
    </Workspace>
  );
}
