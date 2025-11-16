# This Ability – Production Deployment Guide

Tagline: **Empowering Every Story, Celebrating Every Strength.**

This guide walks you through deploying the app to production. The project consists of:

- Frontend: Next.js 14 (App Router, React 18, Tailwind)
- Backend API: Express + TypeScript + Mongoose (MongoDB)
- Payments: Paystack
- File storage: Local disk (default) or MinIO/S3 compatible (optional)

Repository layout:
- `frontend/` – the Next.js site
- `backend/` – the Express API

---

## Requirements

- Node.js 18 LTS or 20 LTS
- MongoDB 6+ (managed Atlas or self-hosted)
- A Paystack account with live keys
- Optional: MinIO or any S3-compatible storage (for image uploads at scale)
- A reverse proxy with TLS (Nginx or Caddy) if exposing to the internet

Notes
- The server includes security middleware (helmet, rate limits, compression), CORS logic, validation (Zod), and sanitize-html.
- Image uploads work with either local disk or MinIO and are returned as absolute URLs the frontend can render.

---

## Environment variables

Create `.env` files based on the provided examples. Only variables present in the examples are documented below.

### Backend (`backend/.env`)

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/this-ability
JWT_SECRET=change_me_dev_secret
PAYSTACK_SECRET_KEY=sk_live_... # replace with your live key

# Storage configuration
# STORAGE_DRIVER can be 'local' or 'minio'
STORAGE_DRIVER=local

# MinIO (S3-compatible) settings (used when STORAGE_DRIVER=minio)
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=changeme
MINIO_SECRET_KEY=changeme
MINIO_BUCKET=this-ability
# Optional base URL for public access, e.g. http://cdn.example.com or https://minio.example.com
# If set, uploaded URLs will look like: ${MINIO_PUBLIC_URL}/${MINIO_BUCKET}/objectName
# If not set, a 7-day presigned URL will be returned.
MINIO_PUBLIC_URL=
```

Tips
- Use a strong `JWT_SECRET` in production.
- For MongoDB Atlas, use the connection string provided by Atlas in `MONGO_URI`.
- When using MinIO behind a CDN, set `MINIO_PUBLIC_URL` to your CDN domain to return cacheable public URLs.

### Frontend (`frontend/.env`)

```
NEXT_PUBLIC_API_BASE=https://api.example.com/api
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_live_... # replace with your live public key
```

Notes
- `NEXT_PUBLIC_API_BASE` must point to the API base including `/api`.
- Only `NEXT_PUBLIC_` variables are exposed to the browser.

---

## Production builds

From the repository root, install dependencies for each app:

```bash
# Backend
cd backend
npm ci

# Frontend
cd ../frontend
npm ci
```

Build artifacts:

```bash
# Backend – transpile TypeScript to dist/
cd backend
npm run build

# Frontend – build .next/ for production
cd ../frontend
npm run build
```

---

## How to run in production

You can run both apps with a process manager (PM2) or under systemd, and place them behind a reverse proxy.

### Option A: PM2 (simple, cross-platform)

Install PM2 globally (on the server):

```bash
npm i -g pm2
```

Start the backend (after `npm run build`):

```bash
cd backend
pm2 start dist/server.js --name this-ability-api --env production
```

Start the frontend:

```bash
cd ../frontend
pm2 start npm --name this-ability-web -- start
```

Persist across reboots:

```bash
pm2 save
pm2 startup
```

View logs:

```bash
pm2 logs this-ability-api
pm2 logs this-ability-web
```

### Option B: systemd units (Linux)

Create two services: one for the API, one for the Next.js server. Example snippets:

`/etc/systemd/system/this-ability-api.service`
```
[Unit]
Description=This Ability API
After=network.target

[Service]
Type=simple
WorkingDirectory=/srv/this-ability/backend
Environment=NODE_ENV=production
EnvironmentFile=/srv/this-ability/backend/.env
ExecStart=/usr/bin/node dist/server.js
Restart=on-failure
User=node
Group=node

[Install]
WantedBy=multi-user.target
```

`/etc/systemd/system/this-ability-web.service`
```
[Unit]
Description=This Ability Web (Next.js)
After=network.target

[Service]
Type=simple
WorkingDirectory=/srv/this-ability/frontend
Environment=NODE_ENV=production
EnvironmentFile=/srv/this-ability/frontend/.env
ExecStart=/usr/bin/npm start --silent
Restart=on-failure
User=node
Group=node

[Install]
WantedBy=multi-user.target
```

Reload and enable:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now this-ability-api this-ability-web
sudo systemctl status this-ability-api this-ability-web
```

---

## Reverse proxy and TLS

Put both apps behind a reverse proxy. Common layouts:
- api.example.com → backend (port 5000)
- www.example.com → frontend (port 3000 by default)

### Nginx (example)

```
# /etc/nginx/sites-available/this-ability

server {
	listen 80;
	server_name api.example.com;
	location / {
		proxy_set_header Host $host;
		proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
		proxy_set_header X-Forwarded-Proto $scheme;
		proxy_pass http://127.0.0.1:5000;
	}
}

server {
	listen 80;
	server_name www.example.com;
	location / {
		proxy_set_header Host $host;
		proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
		proxy_set_header X-Forwarded-Proto $scheme;
		proxy_pass http://127.0.0.1:3000;
	}
}
```

Then enable HTTPS with Certbot or your preferred ACME client.

### Caddy (example)

```
api.example.com {
	reverse_proxy 127.0.0.1:5000
}

www.example.com {
	reverse_proxy 127.0.0.1:3000
}
```

Caddy will obtain and renew TLS certificates automatically.

---

## Storage configuration (uploads)

You can store uploaded images locally or in MinIO/S3.

- Local (default): files are served from `/uploads` on the API host. In production, prefer putting the API and frontend on the same domain (or subdomains). The server sends `Cross-Origin-Resource-Policy: cross-origin` on `/uploads` so images can be embedded cross-origin if needed.
- MinIO/S3: set `STORAGE_DRIVER=minio` and configure the `MINIO_*` variables. If you set `MINIO_PUBLIC_URL`, the API will return stable public URLs (good for CDN caching). If not set, it will return presigned URLs (expire after 7 days by default).

Make sure your reverse proxy (or CDN) allows caching image responses based on your needs.

---

## Database

- Create a MongoDB database and set `MONGO_URI`.
- If you need seed data, there is a seed script (adjust content as needed):

```bash
cd backend
npm run seed
```

Backups: schedule regular backups of the MongoDB database and, if using MinIO, of the bucket(s) with uploaded images.

---

## Health check

Use a lightweight API route to check liveness/readiness, for example:

```text
GET /api/campaigns
```

If it returns a 200 with a JSON list, the API is up and connected to MongoDB. For external monitors, prefer a dedicated health endpoint if you add one later.

---

## Deployment checklist

- [ ] Set production `.env` files with live secrets and URLs
- [ ] Confirm `NEXT_PUBLIC_API_BASE` matches your API public URL including `/api`
- [ ] Choose storage driver (local vs. MinIO) and test an image upload
- [ ] Build both apps and run them under PM2 or systemd
- [ ] Put them behind a TLS-enabled reverse proxy
- [ ] Verify payments with Paystack live keys in a controlled test
- [ ] Set up backups (MongoDB, MinIO) and monitoring

---

## Troubleshooting

- Next build fails or hangs on Windows
	- Delete `.next/` and re-run `npm run build`. Ensure no other process locks files.
	- Use Node 18/20. Clear package manager caches if needed.
- ChunkLoadError / stale client chunks
	- Restart the frontend process after deploying new builds. Invalidate any CDN cache for `/_next` assets.
- Images not showing
	- For local storage, ensure the backend is reachable at the host in returned URLs and reverse proxy allows `/uploads`.
	- For MinIO, set `MINIO_PUBLIC_URL` (recommended) or ensure clients can access presigned URLs without additional auth.
- CORS issues
	- Deploy frontend and API on the same parent domain when possible. If using different domains, double-check your proxy `Host` header and that API returns correct `Access-Control-Allow-Origin`.
- 502/504 from proxy
	- Confirm backend `PORT` matches what the proxy forwards to. Check PM2/systemd service logs.

---

## Security hardening

- Use a strong `JWT_SECRET`; rotate periodically.
- Prefer HTTPS everywhere; HSTS on public domains.
- Keep Node/OS packages up to date; enable unattended security updates on Linux.
- Restrict database network access (VPC peering or IP allowlists).
- If using MinIO, protect the console and storage with strong credentials and TLS.
- Review rate limits and payload size limits according to your traffic profile.

---

## Upgrade and maintenance

- Build artifacts are not committed; rebuild on every deploy.
- Zero-downtime restarts: `pm2 reload this-ability-web` and `pm2 reload this-ability-api`.
- Backups: test restoring backups regularly.

---

## Quick start (production-like, on a single VM)

```bash
# 1) Clone and enter
git clone <your-fork-or-repo-url> this-ability
cd this-ability

# 2) Prepare env files (edit with real values)
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3) Install and build
cd backend && npm ci && npm run build && cd ..
cd frontend && npm ci && npm run build && cd ..

# 4) Run with PM2
npm i -g pm2
cd backend && pm2 start dist/server.js --name this-ability-api && cd ..
cd frontend && pm2 start npm --name this-ability-web -- start && cd ..

# 5) Point your reverse proxy to:
# - http://127.0.0.1:5000 for api.example.com
# - http://127.0.0.1:3000 for www.example.com
```

---

## Optional: Docker Compose (example)

This example is provided as a starting point. Review and adjust for production (volumes, secrets, healthchecks, resource limits, updates).

```yaml
version: "3.9"
services:
	mongo:
		image: mongo:6
		restart: unless-stopped
		volumes:
			- mongo_data:/data/db
		ports:
			- "27017:27017" # remove in production and use an internal network

	minio:
		image: minio/minio:RELEASE.2025-01-11T00-00-00Z
		command: server /data --console-address ":9001"
		environment:
			- MINIO_ROOT_USER=${MINIO_ACCESS_KEY}
			- MINIO_ROOT_PASSWORD=${MINIO_SECRET_KEY}
		ports:
			- "9000:9000"
			- "9001:9001"
		volumes:
			- minio_data:/data
		restart: unless-stopped

	backend:
		build:
			context: ./backend
		env_file:
			- ./backend/.env
		environment:
			- NODE_ENV=production
			- MONGO_URI=mongodb://mongo:27017/this-ability
		depends_on:
			- mongo
		ports:
			- "5000:5000"
		restart: unless-stopped

	frontend:
		build:
			context: ./frontend
		env_file:
			- ./frontend/.env
		environment:
			- NODE_ENV=production
		ports:
			- "3000:3000"
		restart: unless-stopped

volumes:
	mongo_data:
	minio_data:
```

In production, place a reverse proxy (e.g., Traefik/Caddy/Nginx) in front of `frontend` and `backend`, terminate TLS, and avoid exposing databases directly.

---

If you need help adapting this to your hosting provider (VPS, Render, Railway, Fly.io, Vercel for frontend + separate API, etc.), you can follow the same environment and build steps—only the process manager and proxy details change.
