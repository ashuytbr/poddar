# PODDAR PIX — implementation status

## Delivered

- TanStack Start / React / TypeScript frontend with a premium dark photography design.
- Independent file routes for overview, studio, events, uploads, guest activity, team, subscription, storage, settings, help, administration, sign-in, registration, recovery, password reset, verification and event guest galleries.
- Centralized typed credentialed HTTP client with CSRF header attachment. No browser authentication token storage.
- Real event create/edit/delete requests with confirmation, local search/filter/pagination and server-issued access links rendered as QR PNG/SVG.
- File selection/drop queue, format validation, local duplicate metadata detection, byte-limit validation from presign response, direct signed PUT upload, progress, retry/cancel, and completion notification.
- Explicit consent-gated guest selfie flow, event access request, matching request, authorized previews/downloads and consent withdrawal.
- Account/studio forms, team invitation, external storage/billing/administration data screens.
- No fabricated events, users, payments, metrics, face vectors or matches. The welcome photograph is editorial brand imagery, not a customer event.

## External API is NOT deployed

This delivery is an integration-ready frontend, not a completed production platform. No FastAPI server, database, R2 bucket, recognition worker, SMTP account, payment service or production domain has been provisioned or deployed. No persistent backend exists in this project. Lovable Cloud has not been activated. No direct Cloudflare account integration was opened.

All HTTP calls are contracts for the external implementation, **not a claim that those endpoints exist**. Setting VITE_API_BASE_URL alone does not supply a backend.

Signed-in business workflows cannot be verified end-to-end until the independent service is deployed. Local tests validate frontend restrictions only, never server authorization. Cross-event isolation, role authorization, storage verification, token hashing, revocation, consent version validation and deletion MUST be implemented and tested on that service.

## Known remaining work

- FastAPI implementation, versioned migrations, Argon2id authentication, secure/revocable cookie sessions, single-use recovery tokens, SMTP delivery and exact-origin CORS/CSRF enforcement.
- Private R2 authorization, server content/checksum duplicate verification, durable upload history, cover uploads, upload-job status, retry workers and transactional job claiming.
- InsightFace/ONNX recognition, pgvector matching, event isolation, deletion/retention and guest session expiration.
- Detailed platform administrator users/events/subscriptions/audit/settings screens and API permission enforcement. Current admin page is an overview only.
- Event membership assignment, profile avatars/preferences, QR token issuance/rotation/revocation, original-quality and authorized bulk downloads, printable QR layout.
- Provider-backed checkout/webhook verification, real plans/limits/transactions, exports, analytics and subscription enforcement.
- Server tests for authentication, cross-event denial, R2 authorization, consent withdrawal, session expiry, failed jobs and duplicate content.
- VPS Dockerfiles/Compose, operational health checks, backups, monitoring and deployment execution. The deployment checklist is guidance, not an executable stack.

Do not call this production-ready until the above are completed and verified.

## Source map

- `src/styles.css`: semantic tokens, layout and responsive design.
- `src/components/pix/`: workspace and feature interfaces.
- `src/features/auth.tsx`: external current-user lifecycle.
- `src/lib/api/client.ts`: independent API transport and main response interfaces.
- `src/lib/validation.ts`: frontend permission, file and consent gates.
- `src/routes/`: distinct content routes with page-specific metadata.
- `src/test/pix-rules.test.ts`: frontend rules tests.
- `.env.example`, `deployment/external.env.example`, `docs/API-CONTRACT.md`, `docs/DEPLOYMENT.md`: configuration and deployment handoff.

## Checks

Run `bunx vitest run src/test/pix-rules.test.ts src/test/app-routing.test.tsx` for current frontend rules and route matching. Live configuration-mode UI can be exercised without any account. No mocked login or face match should be treated as production verification.
