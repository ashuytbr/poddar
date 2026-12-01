import { supabase } from "@/integrations/supabase/client";

export const BUCKET = "event-photos";

export interface EventRecord {
  id: string;
  studio_id: string;
  name: string;
  event_type: string;
  event_date: string;
  location: string;
  cover_path: string | null;
  cover_url: string | null;
  guest_access_enabled: boolean;
  allow_selfie_search: boolean;
  allow_downloads: boolean;
  guest_access_expires_at: string | null;
  retention_days: number | null;
  match_max_distance: number;
  access_token: string;
  photo_count: number;
  processed_count: number;
  face_count: number;
  storage_bytes: number;
  guest_views: number;
  download_count: number;
}

export function eventStatus(event: EventRecord): string {
  if (event.guest_access_expires_at && new Date(event.guest_access_expires_at) <= new Date()) return "expired";
  if (!event.guest_access_enabled) return "private";
  if (event.photo_count > event.processed_count) return "processing";
  return "active";
}

export function guestLink(event: Pick<EventRecord, "access_token">) {
  return `${window.location.origin}/e/${event.access_token}`;
}

export function newAccessToken() {
  return (crypto.randomUUID() + crypto.randomUUID()).replaceAll("-", "");
}

export async function listEvents(): Promise<EventRecord[]> {
  const { data, error } = await supabase
    .from("event_stats")
    .select("*")
    .order("event_date", { ascending: false });
  if (error) throw new Error(error.message);
  const rows = data ?? [];
  const paths = rows.flatMap((row) => (row.cover_path ? [row.cover_path] : []));
  const covers = new Map<string, string>();
  if (paths.length) {
    const signed = await supabase.storage.from(BUCKET).createSignedUrls(paths, 3600);
    for (const item of signed.data ?? []) if (item.path && item.signedUrl) covers.set(item.path, item.signedUrl);
  }
  return rows.flatMap((row) =>
    row.id && row.studio_id && row.access_token
      ? [
          {
            id: row.id,
            studio_id: row.studio_id,
            name: row.name ?? "",
            event_type: row.event_type ?? "",
            event_date: row.event_date ?? "",
            location: row.location ?? "",
            cover_path: row.cover_path,
            cover_url: row.cover_path ? (covers.get(row.cover_path) ?? null) : null,
            guest_access_enabled: row.guest_access_enabled ?? false,
            allow_selfie_search: row.allow_selfie_search ?? false,
            allow_downloads: row.allow_downloads ?? false,
            guest_access_expires_at: row.guest_access_expires_at,
            retention_days: row.retention_days,
            match_max_distance: row.match_max_distance ?? 0.5,
            access_token: row.access_token,
            photo_count: row.photo_count ?? 0,
            processed_count: row.processed_count ?? 0,
            face_count: row.face_count ?? 0,
            storage_bytes: row.storage_bytes ?? 0,
            guest_views: row.guest_views ?? 0,
            download_count: row.download_count ?? 0,
          },
        ]
      : [],
  );
}

export function totals(events: EventRecord[]) {
  return events.reduce(
    (sum, e) => ({
      events: sum.events + 1,
      photos: sum.photos + e.photo_count,
      processed: sum.processed + e.processed_count,
      faces: sum.faces + e.face_count,
      guests: sum.guests + e.guest_views,
      downloads: sum.downloads + e.download_count,
      bytes: sum.bytes + e.storage_bytes,
    }),
    { events: 0, photos: 0, processed: 0, faces: 0, guests: 0, downloads: 0, bytes: 0 },
  );
}

export function fileExtension(file: File) {
  return file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
}
