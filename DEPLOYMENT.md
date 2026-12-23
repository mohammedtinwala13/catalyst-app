# Catalyst — Cloudflare Waitlist & Admin Deployment Guide

This repository uses Cloudflare Workers (with Workers Static Assets) and Cloudflare D1 on the free tier.

> **Important:** No Cloudflare resources or production secrets have been created automatically. Follow the steps below to provision your D1 database, Turnstile widget, and secrets.

---

## 1. Prerequisites

- Node.js 20+ (verified on Node 24)
- A free Cloudflare account
- Wrangler CLI authenticated:

```bash
npx wrangler login
```

---

## 2. Create the D1 Database

Create the database named `catalyst-waitlist`:

```bash
npx wrangler d1 create catalyst-waitlist
```

Copy the returned `database_id` UUID and replace `REPLACE_WITH_D1_DATABASE_ID` in `wrangler.jsonc`.

Apply the schema migration:

```bash
# Local D1 (for development)
npx wrangler d1 migrations apply catalyst-waitlist --local

# Remote D1 (production)
npx wrangler d1 migrations apply catalyst-waitlist --remote
```

---

## 3. Configure Cloudflare Turnstile (Bot Protection)

1. Open the Cloudflare Dashboard → **Turnstile** → **Add widget**.
2. Add your production domain (and `localhost` if testing locally).
3. Copy the **Site Key** and **Secret Key**.
4. Put the public **Site Key** in `wrangler.jsonc` under `vars.TURNSTILE_SITE_KEY`.
5. Store the **Secret Key** as a Cloudflare secret (never commit it):

```bash
npx wrangler secret put TURNSTILE_SECRET_KEY
```

---

## 4. Configure Admin Authentication (`/admin/waitlist`)

Admin login uses PBKDF2-SHA-256 password verification and HMAC-SHA-256 signed `HttpOnly; SameSite=Strict; Secure` session cookies. No admin password is stored in frontend code or source control.

1. Set your admin email in `wrangler.jsonc` under `vars.ADMIN_EMAIL`.
2. Generate a PBKDF2 password hash locally:

```bash
node scripts/hash-admin-password.mjs "YourStrongUniquePasswordHere"
```

3. Upload the generated hash as a secret:

```bash
npx wrangler secret put ADMIN_PASSWORD_HASH
```

4. Generate a random 32-byte session signing secret and upload it:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
npx wrangler secret put SESSION_SECRET
```

---

## 5. Local Development

1. Copy `.dev.vars.example` to `.dev.vars` and fill in your local values (the example includes Cloudflare's official always-pass Turnstile test keys for local testing only).
2. Build static assets into `dist/`:

```bash
npm run build
```

3. Run the Worker + local D1 + static site together:

```bash
npx wrangler dev
```

Visit:
- Landing page & waitlist: `http://localhost:8787/`
- Health check: `http://localhost:8787/api/health`
- Admin dashboard: `http://localhost:8787/admin/waitlist`

---

## 6. Deploy to Production

```bash
npm run build
npx wrangler deploy
```

After deploying, verify:
- `GET https://<your-domain>/api/health` returns `{"status":"ok","database":"ok",...}`
- Submitting the waitlist form inserts a row into D1 (`npx wrangler d1 execute catalyst-waitlist --remote --command "SELECT COUNT(*) FROM waitlist;"`)
- Duplicate email returns HTTP `409`
- `GET https://<your-domain>/api/admin/waitlist` without signing in returns HTTP `401`
- Signing in at `/admin/waitlist` shows analytics, filters, detail view, status updates, and CSV export.

---

## 7. Required Environment Variables & Secrets Summary

| Name | Type | Purpose |
| --- | --- | --- |
| `DB` | D1 Binding | `catalyst-waitlist` database |
| `ASSETS` | Static Assets Binding | Serves `./dist` |
| `TURNSTILE_SITE_KEY` | Var (public) | Turnstile widget site key |
| `TURNSTILE_SECRET_KEY` | Secret | Server-side Turnstile verification |
| `ADMIN_EMAIL` | Var | Allowed administrator email |
| `ADMIN_PASSWORD_HASH` | Secret | PBKDF2-SHA-256 hash (`scripts/hash-admin-password.mjs`) |
| `SESSION_SECRET` | Secret | HMAC-SHA-256 cookie signing secret |
| `ALLOWED_ORIGINS` | Var (optional) | Comma-separated extra CORS origins |
| `CONTACT_EMAIL` | Var (optional) | Public contact email (`hello@catalyst.example`) |

---

## 8. Running Tests

```bash
# Build dist/
npm run build

# Worker API & security tests (Node built-in test runner)
node --test tests/worker.test.mjs
```
