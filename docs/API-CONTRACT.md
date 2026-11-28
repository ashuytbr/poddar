# External API contract — proposed, not deployed

Base: configurable `VITE_API_BASE_URL`, prefix `/api/v1`. Auth cookies belong to the API host, use HttpOnly / Secure and an appropriate SameSite setting. Accept credentials from the exact frontend origin only. Validate Origin and CSRF on all mutations. Expose a non-HttpOnly `pix_csrf` cookie readable on the frontend origin, or agree an alternative CSRF bootstrap contract before deployment. Current browser transport attaches it as `X-CSRF-Token` when present. Missing cookie does NOT waive server CSRF enforcement.

Errors: non-2xx with `{ "detail": "safe public explanation" }`. Never return secrets, tokens, credentials or internal biometric values. Endpoint authorization must happen on the server, irrespective of frontend role checks. GET lists currently return all accessible items; client search/filter/pagination is local. Add server pagination for production-scale event volumes.

## Account

| Method | Path | Request / response |
|---|---|---|
| GET | `/auth/me` | `{id,email,display_name,role,suspended}`; unauthenticated 401 |
| POST | `/auth/register` | `{email,password,display_name}`; normal photographer only; verification required |
| POST | `/auth/login` | `{email,password}` -> user; set cookie |
| POST | `/auth/logout` | revoke server session; 204 |
| POST | `/auth/forgot-password` | `{email}`; non-enumerating response |
| POST | `/auth/reset-password` | `{token,password}`; expiring single-use token |
| POST | `/auth/verify-email` | `{token}`; expiring single-use token |
| PATCH | `/profiles/me` | `{display_name}`; owner only |
| GET | `/health` | safe service health |

Roles: `super_admin`, `photographer`, `event_manager`, `guest`. No self-selected role in registration. Suspended accounts must be rejected by every protected API, not merely the UI.

## Studios and events

- GET `/studios` -> `{items:[{id,name,website,contact_email,location}]}`
- POST `/studios`, PATCH `/studios/{id}` -> accept those editable studio fields.
- GET `/events` -> `{items:[Event],total}`. Return only authorized events.
- POST `/events`, PATCH `/events/{id}` -> `{name,event_type,date,location,guest_access_enabled,allow_selfie_search,allow_downloads,allow_original_downloads,guest_access_expires_at,retention_days}`.
- DELETE `/events/{id}` -> authorized deletion/deletion-job scheduling with audit; 204.
- Event: `{id,name,event_type,date,location,cover_url,photo_count,processed_count,guest_views,status,access_url?}`. Cover URL must be an authorized short-lived URL; access_url is an issued public opaque event token link, never a database ID.
- GET `/dashboard/overview` -> `{total_events,total_photos,total_faces,total_guest_sessions,total_downloads,storage_bytes}`.

## Direct uploads

POST `/events/{id}/uploads/presign` with `{filename,content_type,size_bytes}` -> `{upload_url,object_key,upload_id,max_bytes}`. Enforce session, membership, plan limits and allowed types before signing. R2 CORS must allow the exact frontend origin to PUT Content-Type.

PUT to upload_url from browser, without application cookies or bearer headers. POST `/events/{id}/uploads/complete` with `{upload_id,object_key}`. Verify object size, content, checksum, membership and upload session before recording a photo and scheduling a job. Never accept client-declared completion as proof. Upload retries need idempotency/checksum handling on the server.

## Guest

- GET `/guest/events/{token}` -> public scoped `{name,date,studio_name,cover_url,allow_downloads,privacy_notice,consent_version}`. Check token expiry and revocation; disclose no other event records.
- POST `/guest/sessions` with `{event_token}` -> `{id}`; server cookie establishes scoped guest identity.
- POST `/guest/consent` with `{session_id,consent:true,consent_version}`. Verify session ownership and policy version; audit timestamp.
- POST `/guest/selfie` multipart `selfie` and `session_id`; verify session ownership, active consent, size/type/content; embed only within that event.
- GET `/guest/matches?session_id=...` -> `{items:[{id,preview_url,download_url?}]}`. Never trust a bare supplied session ID: cookie must authorize it. Never return complete event gallery or embeddings.
- POST `/guest/consent/withdraw` with `{session_id}`; revoke, remove matches, trigger biometric deletion under the documented policy.
- Camera capture uses native file capture where supported; gallery upload is the fallback. No fake match fallback.

## Management

- GET `/team` -> `{items:[{id,display_name,email,role}]}`.
- POST `/team/invitations` -> `{email,role:"event_manager"}`. Studio owner authorization; API must scope assignment and prevent privileged invitations.
- GET `/guest-activity` -> `{items:[{id,event_name,created_at,match_count,download_count}]}`. Authorized studio event aggregates, never selfies/embeddings.
- GET `/storage` -> `{used_bytes,limit_bytes:null|number,photo_count}`.
- GET `/subscriptions` -> `{plans:[{id,name,price_minor,currency,interval,storage_limit_bytes,event_limit}],current_plan,status,renewal_date,transactions:[{id,amount_minor,currency,status,created_at}]}`. Interval `monthly` or `annual`; integer minor units. No invented prices.
- POST `/subscriptions/checkout` with `{plan_id}` -> `{checkout_url}`; HTTPS payment provider URL. Only verified provider webhooks may set paid status.
- GET `/admin/overview` -> `{total_users,total_events,total_photos,total_studios}`; super_admin verified by backend.

The database schema, all endpoint implementations and server-side security tests remain external work.
