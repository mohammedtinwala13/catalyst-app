/**
 * Protected admin API handlers for /admin/waitlist.
 * Every data/export/mutation route verifies the HMAC-signed HttpOnly session cookie.
 */
import { jsonResponse } from './waitlist.js';
import {
  verifyPassword,
  verifyAdminSession,
  createSessionCookie,
  clearSessionCookie,
  checkRateLimit,
  timingSafeEqual
} from './security.js';
import { csvEscape, isValidStatus, isValidUuid, cleanSingleLine, PROFESSIONAL_ROLES } from './validation.js';

function isSecureRequest(request) {
  const url = new URL(request.url);
  return url.protocol === 'https:';
}

function unauthorized() {
  return jsonResponse({ ok: false, error: 'Authentication required.', code: 'UNAUTHORIZED' }, 401);
}

export async function handleAdminSession(request, env) {
  const session = await verifyAdminSession(request, env);
  if (!session) return jsonResponse({ authenticated: false }, 200);
  return jsonResponse({ authenticated: true, email: session.email }, 200);
}

export async function handleAdminLogin(request, env) {
  const adminEmail = (env.ADMIN_EMAIL || '').trim().toLowerCase();
  const passwordHash = env.ADMIN_PASSWORD_HASH || '';
  const sessionSecret = env.SESSION_SECRET || '';

  if (!adminEmail || !passwordHash || sessionSecret.length < 16) {
    return jsonResponse(
      { ok: false, error: 'Admin authentication is not configured on this deployment.', code: 'ADMIN_NOT_CONFIGURED' },
      503
    );
  }

  const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
  const rate = await checkRateLimit(env.DB, 'admin-login', clientIp, { limit: 10, windowSeconds: 900 });
  if (!rate.allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many sign-in attempts. Please wait and try again.', code: 'RATE_LIMITED' },
      429,
      { 'Retry-After': String(rate.retryAfter || 60) }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request.', code: 'INVALID_JSON' }, 400);
  }

  const email = cleanSingleLine(body?.email ?? '', 254).toLowerCase();
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!email || !password) {
    return jsonResponse({ ok: false, error: 'Enter both your email and password.', code: 'MISSING_CREDENTIALS' }, 400);
  }

  const emailOk = timingSafeEqual(email, adminEmail);
  const passwordOk = await verifyPassword(password, passwordHash);
  if (!emailOk || !passwordOk) {
    return jsonResponse({ ok: false, error: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' }, 401);
  }

  const cookie = await createSessionCookie(adminEmail, sessionSecret, isSecureRequest(request));
  return jsonResponse({ ok: true, email: adminEmail }, 200, { 'Set-Cookie': cookie });
}

export function handleAdminLogout(request) {
  return jsonResponse({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie(isSecureRequest(request)) });
}

function buildFilterQuery(url) {
  const conditions = [];
  const params = [];

  const q = cleanSingleLine(url.searchParams.get('q') || '', 120).toLowerCase();
  if (q) {
    const like = `%${q}%`;
    conditions.push(`(LOWER(full_name) LIKE ?${params.length + 1} OR LOWER(email) LIKE ?${params.length + 2})`);
    params.push(like, like);
  }

  const role = cleanSingleLine(url.searchParams.get('role') || '', 80);
  if (role && PROFESSIONAL_ROLES.includes(role)) {
    conditions.push(`role = ?${params.length + 1}`);
    params.push(role);
  }

  const status = cleanSingleLine(url.searchParams.get('status') || '', 40);
  if (status && isValidStatus(status)) {
    conditions.push(`status = ?${params.length + 1}`);
    params.push(status);
  }

  const fromDate = cleanSingleLine(url.searchParams.get('from') || '', 20);
  if (/^\d{4}-\d{2}-\d{2}$/.test(fromDate)) {
    conditions.push(`created_at >= ?${params.length + 1}`);
    params.push(`${fromDate}T00:00:00.000Z`);
  }

  const toDate = cleanSingleLine(url.searchParams.get('to') || '', 20);
  if (/^\d{4}-\d{2}-\d{2}$/.test(toDate)) {
    conditions.push(`created_at <= ?${params.length + 1}`);
    params.push(`${toDate}T23:59:59.999Z`);
  }

  return {
    where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
    params
  };
}

export async function handleAdminList(request, env) {
  const session = await verifyAdminSession(request, env);
  if (!session) return unauthorized();
  if (!env.DB) return jsonResponse({ ok: false, error: 'Database unavailable.' }, 503);

  const url = new URL(request.url);
  const { where, params } = buildFilterQuery(url);

  const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit') || 50) || 50));
  const offset = Math.max(0, Number(url.searchParams.get('offset') || 0) || 0);

  const now = new Date();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
  const startOfWeek = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6)).toISOString();
  const startOf14Days = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 13)).toISOString();

  try {
    const [totals, byRole, byCity, trend, filteredCount, rows] = await Promise.all([
      env.DB.prepare(
        `SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN created_at >= ?1 THEN 1 ELSE 0 END) AS today,
          SUM(CASE WHEN created_at >= ?2 THEN 1 ELSE 0 END) AS this_week,
          SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) AS new_count
        FROM waitlist`
      )
        .bind(startOfToday, startOfWeek)
        .first(),
      env.DB.prepare('SELECT role, COUNT(*) AS count FROM waitlist GROUP BY role ORDER BY count DESC').all(),
      env.DB.prepare(
        "SELECT COALESCE(NULLIF(TRIM(city), ''), 'Not specified') AS city, COUNT(*) AS count FROM waitlist GROUP BY COALESCE(NULLIF(TRIM(city), ''), 'Not specified') ORDER BY count DESC LIMIT 12"
      ).all(),
      env.DB.prepare(
        'SELECT SUBSTR(created_at, 1, 10) AS day, COUNT(*) AS count FROM waitlist WHERE created_at >= ?1 GROUP BY day ORDER BY day ASC'
      )
        .bind(startOf14Days)
        .all(),
      env.DB.prepare(`SELECT COUNT(*) AS count FROM waitlist ${where}`).bind(...params).first(),
      env.DB.prepare(
        `SELECT id, full_name, email, role, skills, reason_for_joining, city, status, created_at, updated_at, linkedin_url, portfolio_url
         FROM waitlist ${where}
         ORDER BY created_at DESC
         LIMIT ?${params.length + 1} OFFSET ?${params.length + 2}`
      )
        .bind(...params, limit, offset)
        .all()
    ]);

    return jsonResponse({
      ok: true,
      stats: {
        total: Number(totals?.total || 0),
        today: Number(totals?.today || 0),
        thisWeek: Number(totals?.this_week || 0),
        newCount: Number(totals?.new_count || 0),
        byRole: (byRole?.results || []).map((r) => ({ role: r.role, count: Number(r.count) })),
        byCity: (byCity?.results || []).map((r) => ({ city: r.city, count: Number(r.count) })),
        trend: (trend?.results || []).map((r) => ({ day: r.day, count: Number(r.count) }))
      },
      pagination: {
        total: Number(filteredCount?.count || 0),
        limit,
        offset
      },
      items: rows?.results || []
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to load waitlist data.' }, 500);
  }
}

export async function handleAdminDetail(request, env, id) {
  const session = await verifyAdminSession(request, env);
  if (!session) return unauthorized();
  if (!isValidUuid(id)) return jsonResponse({ ok: false, error: 'Invalid record identifier.' }, 400);
  if (!env.DB) return jsonResponse({ ok: false, error: 'Database unavailable.' }, 503);

  try {
    const row = await env.DB.prepare(
      `SELECT id, full_name, email, role, skills, reason_for_joining, linkedin_url, portfolio_url,
              startup_description, city, additional_information, consent_given, created_at,
              updated_at, status, source, turnstile_verified
       FROM waitlist WHERE id = ?1 LIMIT 1`
    )
      .bind(id)
      .first();
    if (!row) return jsonResponse({ ok: false, error: 'Registration not found.' }, 404);
    return jsonResponse({ ok: true, item: row });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to load registration.' }, 500);
  }
}

export async function handleAdminUpdateStatus(request, env, id) {
  const session = await verifyAdminSession(request, env);
  if (!session) return unauthorized();
  if (!isValidUuid(id)) return jsonResponse({ ok: false, error: 'Invalid record identifier.' }, 400);
  if (!env.DB) return jsonResponse({ ok: false, error: 'Database unavailable.' }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request.' }, 400);
  }

  const status = cleanSingleLine(body?.status ?? '', 40);
  if (!isValidStatus(status)) {
    return jsonResponse({ ok: false, error: 'Invalid status value.' }, 400);
  }

  try {
    const now = new Date().toISOString();
    const res = await env.DB.prepare('UPDATE waitlist SET status = ?1, updated_at = ?2 WHERE id = ?3')
      .bind(status, now, id)
      .run();
    const changes = Number(res?.meta?.changes ?? 0);
    if (changes === 0) return jsonResponse({ ok: false, error: 'Registration not found.' }, 404);
    return jsonResponse({ ok: true, id, status, updated_at: now });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to update status.' }, 500);
  }
}

export async function handleAdminExportCsv(request, env) {
  const session = await verifyAdminSession(request, env);
  if (!session) return unauthorized();
  if (!env.DB) return jsonResponse({ ok: false, error: 'Database unavailable.' }, 503);

  const url = new URL(request.url);
  const { where, params } = buildFilterQuery(url);

  try {
    const rows = await env.DB.prepare(
      `SELECT id, full_name, email, role, skills, reason_for_joining, linkedin_url, portfolio_url,
              startup_description, city, additional_information, status, created_at, updated_at, source
       FROM waitlist ${where}
       ORDER BY created_at DESC`
    )
      .bind(...params)
      .all();

    const headers = [
      'id',
      'full_name',
      'email',
      'role',
      'skills',
      'reason_for_joining',
      'linkedin_url',
      'portfolio_url',
      'startup_description',
      'city',
      'additional_information',
      'status',
      'created_at',
      'updated_at',
      'source'
    ];
    const lines = [headers.map(csvEscape).join(',')];
    for (const row of rows?.results || []) {
      lines.push(headers.map((h) => csvEscape(row[h])).join(','));
    }

    const dateStamp = new Date().toISOString().slice(0, 10);
    return new Response(lines.join('\r\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="catalyst-waitlist-${dateStamp}.csv"`,
        'Cache-Control': 'no-store'
      }
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to export waitlist CSV.' }, 500);
  }
}
