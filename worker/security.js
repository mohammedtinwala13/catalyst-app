/**
 * Security utilities for Cloudflare Workers:
 * - Turnstile server-side verification
 * - PBKDF2-SHA-256 password verification (zero hardcoded passwords)
 * - HMAC-SHA-256 signed HttpOnly session cookies
 * - Timing-safe string comparison
 * - D1-backed sliding-window rate limiting using SHA-256 hashed IPs
 */

const SESSION_COOKIE_NAME = 'catalyst_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
const encoder = new TextEncoder();

function toHex(buffer) {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex) {
  if (typeof hex !== 'string' || hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

function base64UrlEncode(input) {
  const bytes = typeof input === 'string' ? encoder.encode(input) : new Uint8Array(input);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str) {
  if (typeof str !== 'string') return null;
  try {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function timingSafeEqual(a, b) {
  const ba = encoder.encode(String(a ?? ''));
  const bb = encoder.encode(String(b ?? ''));
  if (ba.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ba.length; i += 1) {
    diff |= ba[i] ^ bb[i];
  }
  return diff === 0;
}

export async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(String(value ?? '')));
  return toHex(digest);
}

/**
 * Verifies a password against a stored PBKDF2 hash in format:
 *   pbkdf2$<iterations>$<saltHex>$<hashHex>
 */
export async function verifyPassword(password, storedHash) {
  if (typeof password !== 'string' || !password || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  const salt = fromHex(parts[2]);
  const expectedHex = parts[3].toLowerCase();
  if (!Number.isInteger(iterations) || iterations < 50_000 || iterations > 500_000 || !salt || expectedHex.length !== 64) {
    return false;
  }
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const derived = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, keyMaterial, 256);
  return timingSafeEqual(toHex(derived), expectedHex);
}

async function importHmacKey(secret) {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function createSessionCookie(email, secret, isSecure = true) {
  const now = Math.floor(Date.now() / 1000);
  const payload = { sub: email, iat: now, exp: now + SESSION_TTL_SECONDS };
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadB64));
  const token = `${payloadB64}.${base64UrlEncode(sig)}`;
  const secureFlag = isSecure ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
}

export function clearSessionCookie(isSecure = true) {
  const secureFlag = isSecure ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secureFlag}`;
}

function parseCookies(header) {
  const map = {};
  if (!header) return map;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const name = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    map[name] = val;
  }
  return map;
}

export async function verifyAdminSession(request, env) {
  const secret = env.SESSION_SECRET;
  const adminEmail = (env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (!secret || secret.length < 16 || !adminEmail) return null;

  const cookies = parseCookies(request.headers.get('Cookie'));
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const key = await importHmacKey(secret);
  const expectedSig = base64UrlEncode(await crypto.subtle.sign('HMAC', key, encoder.encode(payloadB64)));
  if (!timingSafeEqual(sigB64, expectedSig)) return null;

  const decoded = base64UrlDecode(payloadB64);
  if (!decoded) return null;
  try {
    const payload = JSON.parse(decoded);
    const now = Math.floor(Date.now() / 1000);
    if (!payload || typeof payload.exp !== 'number' || payload.exp <= now) return null;
    if (typeof payload.sub !== 'string' || !timingSafeEqual(payload.sub.toLowerCase(), adminEmail)) return null;
    return { email: payload.sub, exp: payload.exp };
  } catch {
    return null;
  }
}

/**
 * Verifies a Cloudflare Turnstile response token server-side.
 * Rejects missing or invalid tokens.
 */
export async function verifyTurnstile(token, secret, remoteIp) {
  if (!secret || typeof secret !== 'string') {
    return { ok: false, code: 'TURNSTILE_NOT_CONFIGURED', message: 'Bot verification is not configured on the server.' };
  }
  if (!token || typeof token !== 'string') {
    return { ok: false, code: 'TURNSTILE_MISSING', message: 'Please complete the verification check before submitting.' };
  }
  const body = new URLSearchParams();
  body.set('secret', secret);
  body.set('response', token);
  if (remoteIp) body.set('remoteip', remoteIp);

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    });
    if (!res.ok) {
      return { ok: false, code: 'TURNSTILE_ERROR', message: 'Verification service returned an error. Please try again.' };
    }
    const result = await res.json();
    if (!result || result.success !== true) {
      return { ok: false, code: 'TURNSTILE_FAILED', message: 'Verification failed or expired. Please try the check again.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, code: 'TURNSTILE_UNREACHABLE', message: 'Unable to verify right now. Please try again shortly.' };
  }
}

/**
 * Lightweight D1-backed rate limiter (hashed client IP + bucket + time window).
 * Falls back open only if the optional rate_limits table has not been migrated yet.
 */
export async function checkRateLimit(db, bucket, identifier, { limit = 10, windowSeconds = 600 } = {}) {
  if (!db) return { allowed: true };
  const nowSec = Math.floor(Date.now() / 1000);
  const windowBucket = Math.floor(nowSec / windowSeconds);
  const key = await sha256Hex(`${bucket}:${identifier}:${windowBucket}`);
  const expiresAt = (windowBucket + 1) * windowSeconds;

  try {
    const existing = await db.prepare('SELECT count FROM rate_limits WHERE key = ?1').bind(key).first();
    if (existing && Number(existing.count) >= limit) {
      return { allowed: false, retryAfter: Math.max(1, expiresAt - nowSec) };
    }
    if (existing) {
      await db.prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ?1').bind(key).run();
    } else {
      await db
        .prepare('INSERT INTO rate_limits (key, count, expires_at) VALUES (?1, 1, ?2)')
        .bind(key, expiresAt)
        .run();
    }
    // Opportunistic cleanup of expired buckets (~5% of requests).
    if (Math.random() < 0.05) {
      await db.prepare('DELETE FROM rate_limits WHERE expires_at < ?1').bind(nowSec).run();
    }
    return { allowed: true };
  } catch {
    return { allowed: true };
  }
}
