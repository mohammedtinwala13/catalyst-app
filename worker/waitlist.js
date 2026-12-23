/**
 * Public waitlist API handlers:
 * - GET  /api/health
 * - GET  /api/config     (public non-secret config only, e.g., Turnstile site key)
 * - POST /api/waitlist
 */
import { validateWaitlistPayload } from './validation.js';
import { verifyTurnstile, checkRateLimit } from './security.js';

export function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

export async function handleHealth(env) {
  let dbStatus = 'unconfigured';
  if (env.DB) {
    try {
      await env.DB.prepare('SELECT 1').first();
      dbStatus = 'ok';
    } catch {
      dbStatus = 'error';
    }
  }
  const healthy = dbStatus === 'ok';
  return jsonResponse(
    {
      status: healthy ? 'ok' : 'degraded',
      service: 'catalyst-waitlist-api',
      database: dbStatus,
      turnstileConfigured: Boolean(env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY),
      timestamp: new Date().toISOString()
    },
    healthy ? 200 : 503
  );
}

export function handlePublicConfig(env) {
  return jsonResponse({
    turnstileSiteKey: typeof env.TURNSTILE_SITE_KEY === 'string' ? env.TURNSTILE_SITE_KEY.trim() : '',
    contactEmail: typeof env.CONTACT_EMAIL === 'string' ? env.CONTACT_EMAIL.trim() : 'hello@catalyst.example'
  });
}

export async function handleWaitlistSubmit(request, env) {
  if (!env.DB) {
    return jsonResponse(
      { ok: false, error: 'Waitlist database is not configured yet.', code: 'DB_UNAVAILABLE' },
      503
    );
  }

  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse(
      { ok: false, error: 'Unsupported content type. Send JSON.', code: 'INVALID_CONTENT_TYPE' },
      415
    );
  }

  // Rate limit per hashed client IP: 8 submissions per 10 minutes.
  const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
  const rate = await checkRateLimit(env.DB, 'waitlist', clientIp, { limit: 8, windowSeconds: 600 });
  if (!rate.allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many requests. Please wait a few minutes and try again.', code: 'RATE_LIMITED' },
      429,
      { 'Retry-After': String(rate.retryAfter || 60) }
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.', code: 'INVALID_JSON' }, 400);
  }

  const parsed = validateWaitlistPayload(payload);
  if (!parsed.ok) {
    return jsonResponse(
      { ok: false, error: 'Please fix the highlighted fields and try again.', code: 'VALIDATION_ERROR', errors: parsed.errors },
      400
    );
  }

  // Verify Cloudflare Turnstile token server-side before database insertion.
  const turnstile = await verifyTurnstile(parsed.turnstileToken, env.TURNSTILE_SECRET_KEY, clientIp === 'unknown' ? undefined : clientIp);
  if (!turnstile.ok) {
    const status = turnstile.code === 'TURNSTILE_NOT_CONFIGURED' ? 503 : turnstile.code === 'TURNSTILE_MISSING' ? 400 : 403;
    return jsonResponse(
      { ok: false, error: turnstile.message, code: turnstile.code, field: 'turnstile' },
      status
    );
  }

  const d = parsed.data;
  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  try {
    const existing = await env.DB.prepare('SELECT id FROM waitlist WHERE email = ?1 LIMIT 1').bind(d.email).first();
    if (existing) {
      return jsonResponse(
        {
          ok: false,
          code: 'DUPLICATE_EMAIL',
          field: 'email',
          error: 'This email address is already on the Catalyst waitlist.'
        },
        409
      );
    }

    await env.DB.prepare(
      `INSERT INTO waitlist (
        id, full_name, email, role, skills, reason_for_joining,
        linkedin_url, portfolio_url, startup_description, city,
        additional_information, consent_given, created_at, updated_at,
        status, source, turnstile_verified
      ) VALUES (
        ?1, ?2, ?3, ?4, ?5, ?6,
        ?7, ?8, ?9, ?10,
        ?11, ?12, ?13, ?14,
        'New', ?15, 1
      )`
    )
      .bind(
        id,
        d.full_name,
        d.email,
        d.role,
        d.skills,
        d.reason_for_joining,
        d.linkedin_url,
        d.portfolio_url,
        d.startup_description,
        d.city,
        d.additional_information,
        d.consent_given,
        now,
        now,
        d.source
      )
      .run();

    return jsonResponse(
      {
        ok: true,
        id,
        message: "You're on the list. Thanks for your interest in Catalyst."
      },
      201
    );
  } catch (err) {
    const msg = String(err?.message || '');
    if (msg.includes('UNIQUE') || msg.includes('constraint')) {
      return jsonResponse(
        {
          ok: false,
          code: 'DUPLICATE_EMAIL',
          field: 'email',
          error: 'This email address is already on the Catalyst waitlist.'
        },
        409
      );
    }
    return jsonResponse(
      { ok: false, error: 'We could not save your registration right now. Please try again.', code: 'DB_ERROR' },
      500
    );
  }
}
