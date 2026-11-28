# Independent deployment handoff

The frontend remains compatible with the current TanStack Start environment. Publishing uses Lovable’s Publish flow. Hosting the Lovable app directly on Cloudflare Pages/Workers is not supported by this environment. The independent Python API and private services run on your Hostinger VPS; this frontend does not depend on Lovable Cloud authentication/database/AI gateway.

## Before connecting the frontend

1. Implement and test the API contract in `API-CONTRACT.md`.
2. Provision PostgreSQL with pgvector and versioned migrations. Use UUIDs, vector(512), integer bytes/minor currency units, constraints and event-scoped authorization. Separate users, profiles and privileged role assignment.
3. Deploy FastAPI API, private recognition service and durable worker as separate non-root containers; keep PostgreSQL/recognition ports private. Use InsightFace buffalo_l with ONNX/OpenCV, reviewing the model license for commercial use.
4. Configure a private R2 bucket, scoped access credentials and exact-origin PUT CORS. Issue only short-lived signed URLs after permission validation.
5. Configure SMTP for verification/reset delivery. Set an approved sender and expiring single-use tokens.
6. Put API TLS behind a reverse proxy at `api.pix.poddarx.com`; exact-origin CORS for `https://pix.poddarx.com`. Test Secure cookies and the explicit CSRF bootstrap arrangement documented in the contract.
7. Set `VITE_API_BASE_URL=https://api.pix.poddarx.com` only after the endpoint is live. Rebuild/redeploy through the normal frontend workflow; Vite values are baked at build time. No credential belongs in any VITE variable.
8. Connect the frontend domain using the Publish/custom domain flow; verify domain ownership. No DNS changes were executed.

## Required Compose design (not yet supplied as runnable infrastructure)

- PostgreSQL/pgvector: named persistent volume, health probe via pg_isready, restricted network.
- API: Python production image, migrations run explicitly, health probe, database/R2/SMTP config only in service environment.
- Recognition: private internal HTTP /embed, /detect and /health, real 512-D vectors, bounded CPU/memory; model downloads must be pinned/checksummed and licensed.
- Worker: PostgreSQL-backed queue using atomic claims/transactions, bounded retries, visibility timeout, job errors without biometric payload logs.
- Reverse proxy: TLS, upload-size/rate limits and exact-origin forwarding; no public recognition/database ports.

Do not run automatic destructive migrations or delete named volumes. A Dockerfile/Compose stack would falsely imply server code is supplied: implement the service before creating that deployable stack.

## Backups and recovery requirements

Create encrypted scheduled pg_dump backups outside the VPS. Protect R2 originals with the chosen retention/versioning policy. Backups containing vectors/consent records are sensitive biometric data. Restrict access, define deletion policy, and rehearse restores into an isolated database. Do not overwrite the live database during a restore test. Document RPO/RTO before launch.

## Logging and health

Record structured request IDs, safe status codes, worker state, storage counters and audit actions; never log passwords/session tokens/biometric payloads. Monitor API and worker health, queue age, failed jobs, disk usage and backups. Use a secret store or root-readable untracked env file on the VPS; never commit real deployment secrets.

## Launch verification gates

Use real test accounts and isolated events: registration → verification → login → studio → event → R2 upload → object verification → real face job → event QR → explicit selfie consent → matching scoped to that event → authorized download → consent withdrawal/deletion. Also verify expired sessions/tokens, cross-event denial, forbidden roles, rejected image content, duplicates, failed workers, suspended accounts and verified payment webhooks. None of these external operations has been run in this sandbox.
