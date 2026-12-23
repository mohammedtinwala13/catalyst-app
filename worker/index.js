/**
 * Catalyst Cloudflare Worker entry point.
 * Handles:
 *  - /api/health
 *  - /api/config
 *  - /api/waitlist
 *  - /api/admin/*
 *  - /admin/waitlist  -> serves admin/waitlist.html from ASSETS
 *  - Everything else  -> static assets from ./dist via env.ASSETS
 */
import { handleHealth, handlePublicConfig, handleWaitlistSubmit, jsonResponse } from './waitlist.js';
import {
  handleAdminSession,
  handleAdminLogin,
  handleAdminLogout,
  handleAdminList,
  handleAdminDetail,
  handleAdminUpdateStatus,
  handleAdminExportCsv
} from './admin.js';

function getCorsHeaders(request, env) {
  const origin = request.headers.get('Origin');
  if (!origin) return {};
  const allowedRaw = typeof env.ALLOWED_ORIGINS === 'string' ? env.ALLOWED_ORIGINS : '';
  const allowed = allowedRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const reqOrigin = new URL(request.url).origin;
  if (origin === reqOrigin || allowed.includes(origin)) {
    return {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin'
    };
  }
  return {};
}

function withSecurityHeaders(response, corsHeaders = {}, isAdmin = false) {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (isAdmin) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    headers.set('Cache-Control', 'no-store');
  }
  for (const [k, v] of Object.entries(corsHeaders)) {
    headers.set(k, v);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export async function handleRequest(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();
  const corsHeaders = path.startsWith('/api/') ? getCorsHeaders(request, env) : {};

  if (path.startsWith('/api/') && method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  // Public API routes
  if (path === '/api/health' && method === 'GET') {
    return withSecurityHeaders(await handleHealth(env), corsHeaders);
  }
  if (path === '/api/config' && method === 'GET') {
    return withSecurityHeaders(handlePublicConfig(env), corsHeaders);
  }
  if (path === '/api/waitlist' && method === 'POST') {
    return withSecurityHeaders(await handleWaitlistSubmit(request, env), corsHeaders);
  }

  // Protected admin API routes
  if (path === '/api/admin/session' && method === 'GET') {
    return withSecurityHeaders(await handleAdminSession(request, env), corsHeaders, true);
  }
  if (path === '/api/admin/login' && method === 'POST') {
    return withSecurityHeaders(await handleAdminLogin(request, env), corsHeaders, true);
  }
  if (path === '/api/admin/logout' && method === 'POST') {
    return withSecurityHeaders(handleAdminLogout(request), corsHeaders, true);
  }
  if (path === '/api/admin/waitlist/export' && method === 'GET') {
    return withSecurityHeaders(await handleAdminExportCsv(request, env), corsHeaders, true);
  }
  if (path === '/api/admin/waitlist' && method === 'GET') {
    return withSecurityHeaders(await handleAdminList(request, env), corsHeaders, true);
  }
  const detailMatch = path.match(/^\/api\/admin\/waitlist\/([0-9a-f-]+)$/i);
  if (detailMatch) {
    const id = detailMatch[1];
    if (method === 'GET') {
      return withSecurityHeaders(await handleAdminDetail(request, env, id), corsHeaders, true);
    }
    if (method === 'PATCH') {
      return withSecurityHeaders(await handleAdminUpdateStatus(request, env, id), corsHeaders, true);
    }
  }

  if (path.startsWith('/api/')) {
    return withSecurityHeaders(jsonResponse({ ok: false, error: 'Endpoint not found.' }, 404), corsHeaders);
  }

  // Clean route for admin dashboard UI
  if (path === '/admin/waitlist' || path === '/admin') {
    if (env.ASSETS) {
      const assetUrl = new URL('/admin/waitlist.html', url.origin);
      const res = await env.ASSETS.fetch(new Request(assetUrl.toString(), request));
      return withSecurityHeaders(res, {}, true);
    }
    return withSecurityHeaders(new Response('Admin dashboard asset missing.', { status: 404 }), {}, true);
  }

  // Fallback to static assets served by Cloudflare Workers Static Assets
  if (env.ASSETS) {
    return withSecurityHeaders(await env.ASSETS.fetch(request));
  }
  return new Response('Not found', { status: 404 });
}

export default {
  fetch: handleRequest
};
