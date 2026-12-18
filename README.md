# SriVoraTech — Production Web Platform & Engineering Portal

Full-stack codebase for [https://srivoratech.in](https://srivoratech.in), built with **React 18 + Vite 6** on the frontend and a **hybrid Node/Express 4 + Vercel Serverless API** backend backed by **MongoDB Atlas**, **Redis**, **S3/R2 object storage**, and **Google Sheets** sync.

---

## Architecture Overview

- **Frontend (`src/`)**: React 18 SPA with code-split route transitions (`Home`, `Services`, `Work Showcase`, `Tech Stack`, `Project Estimator`, `Client Portal`, `Blog`, `Careers`, `About`, `Founder Profile`, `Data Deletion`), SEO metadata management, and floating widgets (`Ask SriVoraAI`, `Quick Quote`).
- **Backend API (`api/` route handlers, `api/_lib/` shared modules, `server.js` local/Docker Express)**:
  - **Shared Internal Modules (`api/_lib/`)**: `logger.js`, `mongodb.js`, `ratelimit.js`, `schemas.js`, `security.js`, `storage.js` (ignored by Vercel function routing so helpers are never exposed at `/api/*`).
  - `GET /api/health` — Live readiness probe checking MongoDB and Redis connectivity.
  - `POST /api/contact` — Discovery call / contact enquiries with Zod schema validation, Pino logging, and rate limiting.
  - `POST /api/careers` — Careers applications with Open Positions support and private PDF/DOCX resume uploads to S3/R2 (max 5 MB, MIME + magic-byte validation, URL fallback).
  - `GET/POST/PUT/DELETE /api/reviews` — Verified ratings & testimonials API with admin moderation.
  - `POST /api/portal` — Authenticated isolated client portal APIs.
  - `GET/POST /api/admin/*` & `/api/applications` (`api/admin.js`) — Consolidated admin authentication, applications list, and private resume retrieval across both Express and Vercel.
  - `POST /api/newsletter` — Engineering Digest subscription endpoint.

---

## Quick Start (Local Development)

### 1. Clone & Configure Environment (Node.js >= 20)

```bash
git clone https://github.com/Rajupeace/SriVoraTech.git
cd SriVoraTech
npm install
cp .env.example .env
```

Generate salted `scrypt` password hashes for `ADMIN_PASSWORD_HASH` and `CLIENT_ACCOUNTS_JSON`:

```bash
node -e "const c=require('crypto'),s=c.randomBytes(16).toString('hex'); console.log('scrypt:'+s+':'+c.scryptSync('YOUR_PASSWORD',Buffer.from(s,'hex'),64).toString('hex'))"
```

Fill in `.env` for local or staging services (never commit `.env` to Git). See [.env.example](.env.example) for all server, security, and `CSP_MODE` options.

### 2. Run Locally

```bash
# Terminal 1: Start Express API server on http://127.0.0.1:3001
npm run server

# Terminal 2: Start Vite dev server on http://127.0.0.1:5173
npm run dev
```

Or build the production SPA and serve both UI and `/api/*` together through Express:

```bash
npm run build
npm run server
```

---

## Containerized Stack (Docker & Docker Compose)

The repository includes a multi-stage, non-root `Dockerfile` (Node 20 Alpine) and a full-stack `docker-compose.yml` running:
- **`app`**: Built Vite frontend + Express 4 API server with dynamic `/api/health` `HEALTHCHECK` and persistent `private_data` volume.
- **`mongo`**: Authenticated MongoDB 7 bound to `127.0.0.1:27017` (`MONGO_ROOT_USER`, `MONGO_ROOT_PASSWORD`).
- **`redis`**: Authenticated Redis 7 Alpine bound to `127.0.0.1:6379` (`REDIS_PASSWORD`).

Set `MONGO_ROOT_USER`, `MONGO_ROOT_PASSWORD`, and `REDIS_PASSWORD` in `.env` (or use local defaults), then start:

```bash
docker compose up --build -d
docker compose ps
curl http://127.0.0.1:3001/api/health
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite frontend development server |
| `npm run server` | Run local Express 4 backend + static `dist/` fallback |
| `npm run build` | Build production Vite bundle into `dist/` |
| `npm run lint` | Run backend syntax checks (`node --check`) & client bundle secret scan |
| `npm test` | Run email/validation unit checks (`scripts/test-email-regex.cjs`) |
| `npm run audit:release` | Run security & release gate audit (`scripts/release-gate-audit.cjs`) |
| `npm run verify:live` | Run post-deploy live smoke checks (`scripts/verify-live-deployment.cjs`) |

---

## CI/CD & Deployment Secrets

Automated workflows live in `.github/workflows/`:
- **`ci.yml`** (PRs & pushes to `main`): runs `npm ci`, `npm run lint`, `npm run build`, `npm audit --audit-level=high`, `npm test`, `npm run audit:release`, and `docker build .`.
- **`deploy.yml`** (gated on successful `CI` completion on `main`, or manual dispatch): deploys via pinned Vercel CLI when secrets are set (or waits for Vercel Git Integration) and runs `npm run verify:live`.

### Required GitHub Repository Secrets
- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

### Required Production Environment Variables (Vercel / Host)
- `MONGODB_URI`, `MONGODB_DB`
- `REDIS_URL`
- `IP_HASH_SALT`, `SESSION_SECRET` (32+ char random hex strings)
- `ADMIN_USER`, `ADMIN_PASSWORD_HASH` (salted `scrypt:<saltHex>:<hashHex>`)
- `CLIENT_ACCOUNTS_JSON` (for isolated client portal accounts)
- `ALLOWED_ORIGINS` (`https://www.srivoratech.in,https://srivoratech.in`)
- Optional storage/CSP/notifications: `CSP_MODE`, `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PREFIX`, `GOOGLE_SCRIPT_URL`, `GOOGLE_SHEETS_SPREADSHEET_ID`
- Optional public UI flags: `VITE_CAL_BOOKING_URL`, `VITE_STATUS_PAGE_URL`
