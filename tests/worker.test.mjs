import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { handleRequest } from '../worker/index.js';
import { csvEscape } from '../worker/validation.js';

// Generate a real PBKDF2 hash matching scripts/hash-admin-password.mjs
async function makeHash(password) {
  const iterations = 100_000;
  const salt = new Uint8Array(16);
  webcrypto.getRandomValues(salt);
  const enc = new TextEncoder();
  const key = await webcrypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await webcrypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, key, 256);
  const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `pbkdf2$${iterations}$${toHex(salt)}$${toHex(bits)}`;
}

// Lightweight in-memory D1 mock supporting parameterized queries used by worker/*
function createMockDb({ failNext = false } = {}) {
  const rows = [];
  const rateLimits = new Map();
  let shouldFail = failNext;

  const prepare = (sql) => {
    const query = sql.trim();
    const bind = (...args) => {
      const checkFail = () => {
        if (shouldFail) throw new Error('Simulated D1 failure');
      };
      return {
        async first() {
          checkFail();
          if (query === 'SELECT 1') return { 1: 1 };
          if (query.startsWith('SELECT count FROM rate_limits')) {
            const c = rateLimits.get(args[0]);
            return c !== undefined ? { count: c } : null;
          }
          if (query.startsWith('SELECT id FROM waitlist WHERE email = ?1')) {
            const found = rows.find((r) => r.email === args[0]);
            return found ? { id: found.id } : null;
          }
          if (query.includes('AS total')) {
            const [today, week] = args;
            return {
              total: rows.length,
              today: rows.filter((r) => r.created_at >= today).length,
              this_week: rows.filter((r) => r.created_at >= week).length,
              new_count: rows.filter((r) => r.status === 'New').length
            };
          }
          if (query.startsWith('SELECT COUNT(*) AS count FROM waitlist')) {
            return { count: rows.length };
          }
          if (query.includes('FROM waitlist WHERE id = ?1')) {
            return rows.find((r) => r.id === args[0]) || null;
          }
          return null;
        },
        async all() {
          checkFail();
          if (query.includes('GROUP BY role')) {
            const map = new Map();
            for (const r of rows) map.set(r.role, (map.get(r.role) || 0) + 1);
            return { results: [...map.entries()].map(([role, count]) => ({ role, count })) };
          }
          if (query.includes('GROUP BY COALESCE')) {
            const map = new Map();
            for (const r of rows) {
              const city = (r.city || '').trim() || 'Not specified';
              map.set(city, (map.get(city) || 0) + 1);
            }
            return { results: [...map.entries()].map(([city, count]) => ({ city, count })) };
          }
          if (query.includes('GROUP BY day')) {
            const map = new Map();
            for (const r of rows) {
              if (r.created_at >= args[0]) {
                const day = r.created_at.slice(0, 10);
                map.set(day, (map.get(day) || 0) + 1);
              }
            }
            return { results: [...map.entries()].map(([day, count]) => ({ day, count })) };
          }
          if (query.includes('FROM waitlist')) {
            let filtered = [...rows];
            if (query.includes('LIKE')) {
              const q = String(args[0] || '').replace(/%/g, '');
              filtered = filtered.filter(
                (r) => r.full_name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)
              );
            }
            return { results: filtered };
          }
          return { results: [] };
        },
        async run() {
          checkFail();
          if (query.startsWith('INSERT INTO rate_limits')) {
            rateLimits.set(args[0], 1);
            return { meta: { changes: 1 } };
          }
          if (query.startsWith('UPDATE rate_limits')) {
            rateLimits.set(args[0], (rateLimits.get(args[0]) || 0) + 1);
            return { meta: { changes: 1 } };
          }
          if (query.startsWith('DELETE FROM rate_limits')) {
            return { meta: { changes: 0 } };
          }
          if (query.startsWith('INSERT INTO waitlist')) {
            const email = args[2];
            if (rows.some((r) => r.email === email)) {
              throw new Error('UNIQUE constraint failed: waitlist.email');
            }
            rows.push({
              id: args[0],
              full_name: args[1],
              email,
              role: args[3],
              skills: args[4],
              reason_for_joining: args[5],
              linkedin_url: args[6],
              portfolio_url: args[7],
              startup_description: args[8],
              city: args[9],
              additional_information: args[10],
              consent_given: args[11],
              created_at: args[12],
              updated_at: args[13],
              status: 'New',
              source: args[14],
              turnstile_verified: 1
            });
            return { meta: { changes: 1 } };
          }
          if (query.startsWith('UPDATE waitlist SET status')) {
            const [status, updatedAt, id] = args;
            const row = rows.find((r) => r.id === id);
            if (!row) return { meta: { changes: 0 } };
            row.status = status;
            row.updated_at = updatedAt;
            return { meta: { changes: 1 } };
          }
          return { meta: { changes: 0 } };
        }
      };
    };
    return { bind, first: () => bind().first(), all: () => bind().all(), run: () => bind().run() };
  };

  return {
    prepare,
    rows,
    setFail(v) {
      shouldFail = v;
    }
  };
}

const VALID_PAYLOAD = {
  full_name: 'Riya Sharma',
  email: 'Riya.Sharma@Example.COM',
  role: 'Aspiring Founder',
  skills: 'React, Product Strategy',
  reason_for_joining: 'Looking for a co-founder',
  city: 'Mumbai',
  linkedin_url: 'https://linkedin.com/in/riyasharma',
  portfolio_url: 'https://riyasharma.example',
  startup_description: '=FORMULA_TEST Building climate logistics software',
  consent_given: true,
  turnstile_token: 'valid-token'
};

describe('Catalyst Worker Waitlist & Admin API', () => {
  let env;
  let db;
  let originalFetch;
  const ADMIN_PASSWORD = 'SuperStrongTestPassword!99';

  beforeEach(async () => {
    db = createMockDb();
    const adminHash = await makeHash(ADMIN_PASSWORD);
    env = {
      DB: db,
      TURNSTILE_SITE_KEY: 'test-site-key',
      TURNSTILE_SECRET_KEY: 'test-secret-key',
      ADMIN_EMAIL: 'admin@catalyst.example',
      ADMIN_PASSWORD_HASH: adminHash,
      SESSION_SECRET: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
    };

    originalFetch = globalThis.fetch;
    globalThis.fetch = async (url, init) => {
      if (String(url).includes('turnstile/v0/siteverify')) {
        const body = String(init?.body || '');
        const ok = body.includes('response=valid-token');
        return new Response(JSON.stringify({ success: ok }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      throw new Error(`Unexpected fetch: ${url}`);
    };
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('GET /api/health returns healthy status without exposing secrets', async () => {
    const res = await handleRequest(new Request('https://catalyst.example/api/health'), env);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.database, 'ok');
    assert.equal(body.turnstileConfigured, true);
    assert.equal(body.TURNSTILE_SECRET_KEY, undefined);
    assert.equal(body.SESSION_SECRET, undefined);
  });

  it('POST /api/waitlist registers a valid submission and normalizes email', async () => {
    const res = await handleRequest(
      new Request('https://catalyst.example/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(VALID_PAYLOAD)
      }),
      env
    );
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.ok(body.id);
    assert.equal(db.rows.length, 1);
    assert.equal(db.rows[0].email, 'riya.sharma@example.com');
    assert.equal(db.rows[0].status, 'New');
  });

  it('POST /api/waitlist rejects duplicate normalized email with 409', async () => {
    await handleRequest(
      new Request('https://catalyst.example/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(VALID_PAYLOAD)
      }),
      env
    );
    const dup = await handleRequest(
      new Request('https://catalyst.example/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...VALID_PAYLOAD, email: 'RIYA.SHARMA@EXAMPLE.COM' })
      }),
      env
    );
    assert.equal(dup.status, 409);
    const body = await dup.json();
    assert.equal(body.code, 'DUPLICATE_EMAIL');
  });

  it('POST /api/waitlist rejects invalid email and missing required fields with 400', async () => {
    const res = await handleRequest(
      new Request('https://catalyst.example/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: '', email: 'not-an-email', consent_given: false })
      }),
      env
    );
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.code, 'VALIDATION_ERROR');
    assert.ok(body.errors.full_name);
    assert.ok(body.errors.email);
    assert.ok(body.errors.role);
    assert.ok(body.errors.skills);
    assert.ok(body.errors.reason_for_joining);
    assert.ok(body.errors.consent_given);
  });

  it('POST /api/waitlist rejects missing Turnstile token (400) and invalid token (403)', async () => {
    const missing = await handleRequest(
      new Request('https://catalyst.example/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...VALID_PAYLOAD, turnstile_token: '' })
      }),
      env
    );
    assert.equal(missing.status, 400);
    assert.equal((await missing.json()).code, 'TURNSTILE_MISSING');

    const invalid = await handleRequest(
      new Request('https://catalyst.example/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...VALID_PAYLOAD, turnstile_token: 'bad-token' })
      }),
      env
    );
    assert.equal(invalid.status, 403);
    assert.equal((await invalid.json()).code, 'TURNSTILE_FAILED');
  });

  it('POST /api/waitlist returns safe 500 JSON on database failure', async () => {
    db.setFail(true);
    const res = await handleRequest(
      new Request('https://catalyst.example/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(VALID_PAYLOAD)
      }),
      env
    );
    assert.equal(res.status, 500);
    const body = await res.json();
    assert.equal(body.code, 'DB_ERROR');
    assert.equal(JSON.stringify(body).includes('Simulated D1 failure'), false);
  });

  it('Admin endpoints reject unauthorized requests with 401', async () => {
    const endpoints = [
      ['GET', '/api/admin/waitlist'],
      ['GET', '/api/admin/waitlist/export'],
      ['GET', '/api/admin/waitlist/00000000-0000-4000-8000-000000000000'],
      ['PATCH', '/api/admin/waitlist/00000000-0000-4000-8000-000000000000']
    ];
    for (const [method, path] of endpoints) {
      const res = await handleRequest(new Request(`https://catalyst.example${path}`, { method }), env);
      assert.equal(res.status, 401, `${method} ${path} should return 401`);
    }
  });

  it('Admin login, list, status update, and CSV export work with HttpOnly cookie & formula neutralization', async () => {
    // Seed one waitlist record
    const createRes = await handleRequest(
      new Request('https://catalyst.example/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(VALID_PAYLOAD)
      }),
      env
    );
    const created = await createRes.json();

    // Bad password rejected
    const badLogin = await handleRequest(
      new Request('https://catalyst.example/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@catalyst.example', password: 'wrong-password' })
      }),
      env
    );
    assert.equal(badLogin.status, 401);

    // Good login succeeds and sets HttpOnly cookie
    const loginRes = await handleRequest(
      new Request('https://catalyst.example/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@catalyst.example', password: ADMIN_PASSWORD })
      }),
      env
    );
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('Set-Cookie') || '';
    assert.ok(setCookie.includes('HttpOnly'));
    assert.ok(setCookie.includes('SameSite=Strict'));
    const cookieHeader = setCookie.split(';')[0];

    // Fetch list
    const listRes = await handleRequest(
      new Request('https://catalyst.example/api/admin/waitlist', { headers: { Cookie: cookieHeader } }),
      env
    );
    assert.equal(listRes.status, 200);
    const list = await listRes.json();
    assert.equal(list.stats.total, 1);
    assert.equal(list.items.length, 1);

    // Update status
    const patchRes = await handleRequest(
      new Request(`https://catalyst.example/api/admin/waitlist/${created.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ status: 'Invited' })
      }),
      env
    );
    assert.equal(patchRes.status, 200);
    assert.equal(db.rows[0].status, 'Invited');

    // CSV export neutralizes formula injection
    const csvRes = await handleRequest(
      new Request('https://catalyst.example/api/admin/waitlist/export', { headers: { Cookie: cookieHeader } }),
      env
    );
    assert.equal(csvRes.status, 200);
    assert.ok((csvRes.headers.get('Content-Type') || '').includes('text/csv'));
    const csv = await csvRes.text();
    assert.ok(csv.includes('"\'=FORMULA_TEST Building climate logistics software"'));
    assert.equal(csvEscape('=SUM(A1:A2)'), '"\'=SUM(A1:A2)"');
  });
});
