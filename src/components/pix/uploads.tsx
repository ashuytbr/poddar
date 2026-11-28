import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UploadCloud, FileImage, X, RotateCcw, Upload, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, configured, request } from "@/lib/api/client";
import { validatePhoto, formatBytes, canUpload } from "@/lib/validation";
import { useAuth } from "@/features/auth";
import { Workspace, PageHeading } from "./workspace";
import { EmptyState, ErrorNotice, Field } from "./shared";
type QueueItem = {
  id: string;
  file: File;
  status: "pending" | "uploading" | "complete" | "error" | "cancelled";
  progress: number;
  error?: string;
};
export function UploadsPage() {
  const { user } = useAuth();
  const events = useQuery({
    queryKey: ["events"],
    queryFn: api.events,
    enabled: configured && Boolean(user),
    retry: false,
  });
  const input = useRef<HTMLInputElement>(null);
  const controllers = useRef(new Map<string, AbortController>());
  const [eventId, setEventId] = useState("");
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const patch = (id: string, changes: Partial<QueueItem>) =>
    setQueue((items) => items.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  async function add(files: FileList | File[]) {
    const incoming: QueueItem[] = [];
    for (const file of Array.from(files)) {
      const validation = validatePhoto(file);
      const duplicate = [...queue, ...incoming].some(
        (item) =>
          item.file.name === file.name &&
          item.file.size === file.size &&
          item.file.lastModified === file.lastModified,
      );
      incoming.push({
        id: crypto.randomUUID(),
        file,
        progress: 0,
        status: validation || duplicate ? "error" : "pending",
        ...(validation || duplicate
          ? { error: validation ?? "Duplicate file already in the queue." }
          : {}),
      });
    }
    setQueue((items) => [...items, ...incoming]);
  }
  async function upload() {
    if (!configured) {
      setError(
        "Connect your external API to upload photographs. Selected files stay on your device.",
      );
      return;
    }
    if (!canUpload(user?.role)) {
      setError("Your account does not have upload permission.");
      return;
    }
    if (!eventId) {
      setError("Choose an event first.");
      return;
    }
    setBusy(true);
    setError("");
    for (const item of queue.filter((item) => item.status === "pending")) {
      const controller = new AbortController();
      controllers.current.set(item.id, controller);
      try {
        const signed = await request<{
          upload_url: string;
          object_key: string;
          upload_id: string;
          max_bytes: number;
        }>(`/events/${eventId}/uploads/presign`, {
          method: "POST",
          body: JSON.stringify({
            filename: item.file.name,
            content_type: item.file.type,
            size_bytes: item.file.size,
          }),
          signal: controller.signal,
        });
        const validation = validatePhoto(item.file, signed.max_bytes);
        if (validation) throw new Error(validation);
        patch(item.id, { status: "uploading" });
        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open("PUT", signed.upload_url);
          xhr.setRequestHeader("Content-Type", item.file.type);
          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable)
              patch(item.id, { progress: Math.round((e.loaded / e.total) * 100) });
          };
          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) resolve();
            else reject(new Error(`Storage upload failed (${xhr.status}).`));
          };
          xhr.onerror = () => reject(new Error("Storage is unavailable. Please retry."));
          xhr.onabort = () => reject(new DOMException("Upload cancelled", "AbortError"));
          controller.signal.addEventListener("abort", () => xhr.abort());
          xhr.send(item.file);
        });
        await request(`/events/${eventId}/uploads/complete`, {
          method: "POST",
          body: JSON.stringify({ upload_id: signed.upload_id, object_key: signed.object_key }),
          signal: controller.signal,
        });
        patch(item.id, { status: "complete", progress: 100 });
      } catch (err) {
        patch(item.id, {
          status: controller.signal.aborted ? "cancelled" : "error",
          error: err instanceof Error ? err.message : "Upload failed.",
        });
      } finally {
        controllers.current.delete(item.id);
      }
    }
    setBusy(false);
  }
  return (
    <Workspace title="Upload Photos">
      <PageHeading
        title="Bring your moments together"
        subtitle="Original photographs. One event. A thousand memories."
      />
      <Field label="Choose an event">
        <select
          className="pix-input"
          value={eventId}
          onChange={(e) => setEventId(e.target.value)}
          aria-label="Choose an event"
        >
          <option value="">
            {configured ? "Select an event" : "Connect your API to load events"}
          </option>
          {events.data?.items.map((event) => (
            <option value={event.id} key={event.id}>
              {event.name}
            </option>
          ))}
        </select>
      </Field>
      {events.error && <ErrorNotice message={events.error.message} />}
      <div
        className={`upload-dropzone ${dragging ? "dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void add(e.dataTransfer.files);
        }}
      >
        <UploadCloud size={37} />
        <h2>Drop your photographs here</h2>
        <p>Keep the whole story. From the first look to the last dance.</p>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) void add(e.target.files);
            e.target.value = "";
          }}
        />
        <Button onClick={() => input.current?.click()}>
          <Upload />
          Choose photographs
        </Button>
        <small>JPEG, PNG & WebP · Size limits are set by your studio</small>
      </div>
      {error && <ErrorNotice message={error} />}
      <div className="section-heading">
        <h2>
          Upload queue <span className="section-count">{queue.length}</span>
        </h2>
        {queue.length > 0 && (
          <Button
            onClick={() => void upload()}
            disabled={busy || !queue.some((item) => item.status === "pending")}
          >
            {busy ? "Uploading…" : "Upload pending"}
            <Upload />
          </Button>
        )}
      </div>
      {queue.length ? (
        queue.map((item) => (
          <div className="upload-row" key={item.id}>
            <FileImage size={24} />
            <div>
              <strong>{item.file.name}</strong>
              <p>
                {formatBytes(item.file.size)}
                {item.error ? ` · ${item.error}` : ""}
              </p>
              {item.status === "uploading" && (
                <progress className="upload-progress" max={100} value={item.progress} />
              )}
            </div>
            <span className="upload-status">
              {item.status === "complete" ? (
                <Check size={17} />
              ) : item.status === "uploading" ? (
                `${item.progress}%`
              ) : (
                item.status
              )}
            </span>
            {["error", "cancelled"].includes(item.status) && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Retry ${item.file.name}`}
                onClick={() => patch(item.id, { status: "pending", progress: 0, error: "" })}
              >
                <RotateCcw />
              </Button>
            )}
            {item.status !== "complete" && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${item.file.name}`}
                onClick={() => {
                  controllers.current.get(item.id)?.abort();
                  if (item.status !== "uploading")
                    setQueue((items) => items.filter((q) => q.id !== item.id));
                }}
              >
                <X />
              </Button>
            )}
          </div>
        ))
      ) : (
        <EmptyState
          title="A clean slate"
          text="No photographs selected yet."
          icon={<FileImage />}
        />
      )}
    </Workspace>
  );
}
