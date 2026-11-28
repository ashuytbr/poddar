import { useState, useEffect, useRef } from "react";
import { Camera, ShieldCheck, Upload, ArrowRight, Download, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { request, configured } from "@/lib/api/client";
import { canSearch, validatePhoto } from "@/lib/validation";
import { Brand, EmptyState, ErrorNotice, Modal } from "./shared";
interface GuestEvent {
  name: string;
  date: string;
  studio_name: string;
  cover_url: string | null;
  allow_downloads: boolean;
  privacy_notice: string;
  consent_version: string;
}
interface Match {
  id: string;
  preview_url: string;
  download_url?: string;
}
export function GuestPage({ token }: { token: string }) {
  const [event, setEvent] = useState<GuestEvent | null>(null);
  const [error, setError] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [selected, setSelected] = useState<Match | null>(null);
  const [withdrawn, setWithdrawn] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!configured) return;
    request<GuestEvent>(`/guest/events/${encodeURIComponent(token)}`)
      .then(setEvent)
      .catch((err) => setError(err instanceof Error ? err.message : "This event is unavailable."));
  }, [token]);
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function choose(f: File | null) {
    setError("");
    if (f) {
      const validation = validatePhoto(f);
      if (validation) {
        setError(validation);
        return;
      }
    }
    setFile(f);
    setMatches(null);
  }
  async function search() {
    if (!canSearch(consent, token, file) || !file || !event) return;
    setBusy(true);
    setError("");
    try {
      const session = await request<{ id: string }>("/guest/sessions", {
        method: "POST",
        body: JSON.stringify({ event_token: token }),
      });
      setSessionId(session.id);
      await request("/guest/consent", {
        method: "POST",
        body: JSON.stringify({
          session_id: session.id,
          consent: true,
          consent_version: event.consent_version,
        }),
      });
      const form = new FormData();
      form.append("selfie", file);
      form.append("session_id", session.id);
      await request("/guest/selfie", { method: "POST", body: form });
      const results = await request<{ items: Match[] }>(
        `/guest/matches?session_id=${encodeURIComponent(session.id)}`,
      );
      setMatches(results.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Face matching is unavailable. Please try again later.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function withdraw() {
    setBusy(true);
    try {
      await request("/guest/consent/withdraw", {
        method: "POST",
        body: JSON.stringify({ session_id: sessionId }),
      });
      setMatches(null);
      setFile(null);
      setConsent(false);
      setSessionId("");
      setWithdrawn(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to withdraw consent.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="guest-page">
      <header className="guest-header">
        <Brand />
        <ShieldCheck size={20} className="text-muted-foreground" />
      </header>
      {!configured ? (
        <>
          <h1>Your moments are waiting.</h1>
          <ErrorNotice message="This event gallery isn’t available until the photographer connects their external service. No selfies are uploaded and no face matching is running." />
          <EmptyState
            title="Gallery not connected"
            text="Please check with the photographer for your event’s live gallery."
            icon={<Camera />}
          />
        </>
      ) : event ? (
        <>
          {event.cover_url && (
            <img src={event.cover_url} className="guest-cover" alt={event.name} />
          )}
          <span className="eyebrow">{event.studio_name}</span>
          <h1>{event.name}</h1>
          <p>{event.date.slice(0, 10)}</p>
          {error && <ErrorNotice message={error} />}{" "}
          {withdrawn ? (
            <EmptyState
              title="Your consent is withdrawn"
              text="Your access has been revoked. Biometric deletion follows the event’s privacy policy."
              icon={<ShieldCheck />}
            />
          ) : matches === null ? (
            <div className="guest-flow">
              <h2>Find your part of the story.</h2>
              <input
                ref={input}
                type="file"
                hidden
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => choose(e.target.files?.[0] ?? null)}
              />
              <input
                ref={camera}
                type="file"
                capture="user"
                hidden
                accept="image/*"
                onChange={(e) => choose(e.target.files?.[0] ?? null)}
              />
              {preview ? (
                <>
                  <img className="selfie-preview" src={preview} alt="Your selected selfie" />
                  <Button variant="ghost" onClick={() => choose(null)}>
                    <X />
                    Remove selfie
                  </Button>
                </>
              ) : (
                <div className="upload-dropzone">
                  <Camera size={32} />
                  <h2>A selfie. A connection.</h2>
                  <p>Your face is searched only within this event.</p>
                  <div className="form-actions">
                    <Button variant="outline" onClick={() => camera.current?.click()}>
                      <Camera />
                      Take selfie
                    </Button>
                    <Button onClick={() => input.current?.click()}>
                      <Upload />
                      Upload selfie
                    </Button>
                  </div>
                </div>
              )}
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                I explicitly consent to biometric processing of my selfie to find photographs of me
                in this event. {event.privacy_notice}
              </label>
              <Button
                disabled={!canSearch(consent, token, file) || busy}
                onClick={() => void search()}
              >
                {busy ? "Finding your moments…" : "Find my photos"}
                <ArrowRight />
              </Button>
            </div>
          ) : (
            <div className="guest-flow">
              <div className="section-heading">
                <h2>{matches.length} of your moments</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Try another selfie"
                  onClick={() => setMatches(null)}
                >
                  <RotateCcw />
                </Button>
              </div>
              {matches.length ? (
                <div className="gallery">
                  {matches.map((photo) => (
                    <Button
                      key={photo.id}
                      variant="ghost"
                      className="h-auto p-0"
                      onClick={() => setSelected(photo)}
                      aria-label="Open photograph"
                    >
                      <img src={photo.preview_url} alt="Your matched event photograph" />
                    </Button>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No matches this time"
                  text="Try a clear, front-facing selfie or return when more event photographs are ready."
                  icon={<Camera />}
                />
              )}
              <div className="form-actions">
                <Button variant="outline" disabled={busy} onClick={() => void withdraw()}>
                  Withdraw consent
                </Button>
              </div>
            </div>
          )}
        </>
      ) : error ? (
        <ErrorNotice message={error} />
      ) : (
        <EmptyState title="Opening your event…" text="Checking private gallery access." />
      )}
      <Modal open={selected !== null} onClose={() => setSelected(null)} title="Your moment">
        {selected && (
          <>
            <img src={selected.preview_url} alt="Fullscreen event photograph" />
            {event?.allow_downloads && selected.download_url && (
              <Button asChild>
                <a href={selected.download_url} download rel="noreferrer">
                  <Download />
                  Download photograph
                </a>
              </Button>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}
