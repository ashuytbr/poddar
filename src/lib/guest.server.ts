import { supabaseAdmin } from "@/integrations/supabase/client.server";

const BUCKET = "event-photos";
const SESSION_HOURS = 24;

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function browserUrl(url: string) {
  const server = process.env["SUPABASE_URL"];
  const browser = process.env["VITE_SUPABASE_URL"];
  return server && browser && url.startsWith(server) ? browser + url.slice(server.length) : url;
}

async function findEvent(token: string) {
  const { data } = await supabaseAdmin
    .from("events")
    .select(
      "id, studio_id, name, event_date, cover_path, guest_access_enabled, allow_selfie_search, allow_downloads, guest_access_expires_at, match_max_distance",
    )
    .eq("access_token", token)
    .maybeSingle();
  if (!data || !data.guest_access_enabled) return null;
  if (data.guest_access_expires_at && new Date(data.guest_access_expires_at) <= new Date()) return null;
  return data;
}

export async function loadGuestEvent(token: string) {
  const event = await findEvent(token);
  if (!event) return null;
  const { data: studio } = await supabaseAdmin
    .from("studios")
    .select("name")
    .eq("id", event.studio_id)
    .maybeSingle();
  let coverUrl: string | null = null;
  if (event.cover_path) {
    const { data } = await supabaseAdmin.storage.from(BUCKET).createSignedUrl(event.cover_path, 3600);
    coverUrl = data ? browserUrl(data.signedUrl) : null;
  }
  return {
    name: event.name,
    date: event.event_date,
    studio_name: studio?.name ?? "",
    cover_url: coverUrl,
    allow_selfie_search: event.allow_selfie_search,
    allow_downloads: event.allow_downloads,
  };
}

export async function searchGuestPhotos(token: string, descriptor: number[], consentVersion: string) {
  const event = await findEvent(token);
  if (!event) return { ok: false as const, error: "This event gallery is not available." };
  if (!event.allow_selfie_search)
    return { ok: false as const, error: "Selfie search is turned off for this event." };

  const { data: matches, error } = await supabaseAdmin.rpc("match_event_faces", {
    _event: event.id,
    _embedding: JSON.stringify(descriptor),
    _max_distance: event.match_max_distance,
  });
  if (error) {
    console.error("match_event_faces failed", error.message);
    return { ok: false as const, error: "Face matching is unavailable right now. Please try again." };
  }
  const rows = matches ?? [];

  const sessionToken = crypto.randomUUID() + crypto.randomUUID();
  const limit = Date.now() + SESSION_HOURS * 3600_000;
  const eventLimit = event.guest_access_expires_at ? new Date(event.guest_access_expires_at).getTime() : limit;
  const { data: session, error: sessionError } = await supabaseAdmin
    .from("guest_sessions")
    .insert({
      event_id: event.id,
      token_hash: await sha256(sessionToken),
      consent_version: consentVersion,
      expires_at: new Date(Math.min(limit, eventLimit)).toISOString(),
      match_count: rows.length,
    })
    .select("id")
    .single();
  if (sessionError || !session) {
    console.error("guest session failed", sessionError?.message);
    return { ok: false as const, error: "We couldn't start your gallery. Please try again." };
  }
  if (rows.length === 0) return { ok: true as const, sessionToken, items: [] };

  await supabaseAdmin
    .from("guest_photo_matches")
    .insert(rows.map((m) => ({ session_id: session.id, photo_id: m.photo_id, distance: m.distance })));
  const { data: photos } = await supabaseAdmin
    .from("photos")
    .select("id, storage_path")
    .eq("event_id", event.id)
    .in(
      "id",
      rows.map((m) => m.photo_id),
    );
  const paths = (photos ?? []).map((p) => p.storage_path);
  const storage = supabaseAdmin.storage.from(BUCKET);
  const [previews, downloads] = await Promise.all([
    storage.createSignedUrls(paths, 3600),
    event.allow_downloads ? storage.createSignedUrls(paths, 3600, { download: true }) : null,
  ]);
  const order = new Map(rows.map((m, i) => [m.photo_id, i]));
  const items = (photos ?? [])
    .map((photo, i) => {
      const preview = previews.data?.[i]?.signedUrl;
      const download = downloads?.data?.[i]?.signedUrl;
      return preview
        ? { id: photo.id, preview_url: browserUrl(preview), download_url: download ? browserUrl(download) : null }
        : null;
    })
    .filter((item) => item !== null)
    .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  return { ok: true as const, sessionToken, items };
}

async function findSession(sessionToken: string) {
  const { data } = await supabaseAdmin
    .from("guest_sessions")
    .select("id, expires_at, download_count")
    .eq("token_hash", await sha256(sessionToken))
    .maybeSingle();
  if (!data || new Date(data.expires_at) <= new Date()) return null;
  return data;
}

export async function recordGuestDownload(sessionToken: string, photoId: string) {
  const session = await findSession(sessionToken);
  if (!session) return { ok: false };
  const { data: match } = await supabaseAdmin
    .from("guest_photo_matches")
    .select("photo_id")
    .eq("session_id", session.id)
    .eq("photo_id", photoId)
    .maybeSingle();
  if (!match) return { ok: false };
  await supabaseAdmin
    .from("guest_sessions")
    .update({ download_count: session.download_count + 1 })
    .eq("id", session.id);
  return { ok: true };
}

export async function withdrawGuestConsent(sessionToken: string) {
  const { error } = await supabaseAdmin
    .from("guest_sessions")
    .delete()
    .eq("token_hash", await sha256(sessionToken));
  return { ok: !error };
}
