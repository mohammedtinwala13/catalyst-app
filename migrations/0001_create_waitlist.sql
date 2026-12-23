-- Catalyst Waitlist D1 Database Schema
-- Database name: catalyst-waitlist
-- Apply locally:  npx wrangler d1 migrations apply catalyst-waitlist --local
-- Apply remote:   npx wrangler d1 migrations apply catalyst-waitlist --remote

CREATE TABLE IF NOT EXISTS waitlist (
  id TEXT PRIMARY KEY NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL,
  skills TEXT NOT NULL,
  reason_for_joining TEXT NOT NULL,
  linkedin_url TEXT,
  portfolio_url TEXT,
  startup_description TEXT,
  city TEXT,
  additional_information TEXT,
  consent_given INTEGER NOT NULL DEFAULT 0 CHECK (consent_given IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Invited', 'Converted', 'Archived')),
  source TEXT NOT NULL DEFAULT 'website',
  turnstile_verified INTEGER NOT NULL DEFAULT 0 CHECK (turnstile_verified IN (0, 1))
);

CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist (email);
CREATE INDEX IF NOT EXISTS idx_waitlist_created_at ON waitlist (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_waitlist_status ON waitlist (status);
CREATE INDEX IF NOT EXISTS idx_waitlist_role ON waitlist (role);

-- Lightweight D1-backed rate limit table (stores only SHA-256 hashed IP + window key).
-- Safe for Cloudflare free tier without KV or Durable Objects.
CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_expires_at ON rate_limits (expires_at);
