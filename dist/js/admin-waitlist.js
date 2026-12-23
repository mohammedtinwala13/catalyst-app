/* Protected Catalyst Waitlist Admin Dashboard client.
 * Never embeds admin credentials; every operation relies on server-side HttpOnly session auth.
 */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (v) =>
    String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const STATUS_OPTIONS = ['New', 'Contacted', 'Invited', 'Converted', 'Archived'];

  /* Theme */
  const themeBtn = $('#adm-theme-toggle');
  function applyTheme(t) {
    const next = t === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    themeBtn?.setAttribute('aria-pressed', String(next === 'light'));
    if (themeBtn) themeBtn.firstElementChild.textContent = next === 'light' ? '☾' : '☼';
  }
  applyTheme(localStorage.getItem('catalyst-theme') === 'light' ? 'light' : 'dark');
  themeBtn?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('catalyst-theme', next);
    applyTheme(next);
  });

  const loadingEl = $('#adm-loading');
  const loginView = $('#adm-login-view');
  const dashView = $('#adm-dashboard-view');
  const logoutBtn = $('#adm-logout');
  const loginError = $('#adm-login-error');
  const dashError = $('#adm-dash-error');

  function fmtDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d)) return '—';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function showLogin() {
    loadingEl.hidden = true;
    dashView.hidden = true;
    logoutBtn.hidden = true;
    loginView.hidden = false;
  }

  function showDashboard(email) {
    loadingEl.hidden = true;
    loginView.hidden = true;
    dashView.hidden = false;
    logoutBtn.hidden = false;
    $('#adm-signed-in-as').textContent = `Signed in as ${email}`;
  }

  function currentFilterParams() {
    const params = new URLSearchParams();
    const q = $('#flt-q')?.value.trim();
    const role = $('#flt-role')?.value;
    const status = $('#flt-status')?.value;
    const from = $('#flt-from')?.value;
    const to = $('#flt-to')?.value;
    if (q) params.set('q', q);
    if (role) params.set('role', role);
    if (status) params.set('status', status);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    return params;
  }

  function renderBars(el, rows, labelKey) {
    if (!el) return;
    if (!rows || rows.length === 0) {
      el.innerHTML = '<li style="color:var(--ed-muted);font-size:0.84rem;">No data yet.</li>';
      return;
    }
    const max = Math.max(...rows.map((r) => r.count), 1);
    el.innerHTML = rows
      .map((r) => {
        const pct = Math.max(4, Math.round((r.count / max) * 100));
        return `<li class="adm-bar-item">
          <div class="adm-bar-meta"><span>${esc(r[labelKey])}</span><strong>${r.count}</strong></div>
          <div class="adm-bar-track"><div class="adm-bar-fill" style="width:${pct}%"></div></div>
        </li>`;
      })
      .join('');
  }

  function renderTrend(el, trend) {
    if (!el) return;
    if (!trend || trend.length === 0) {
      el.innerHTML = '<p style="color:var(--ed-muted);font-size:0.84rem;margin:auto;">No registrations in the last 14 days.</p>';
      return;
    }
    const max = Math.max(...trend.map((t) => t.count), 1);
    el.innerHTML = trend
      .map((t) => {
        const h = Math.max(6, Math.round((t.count / max) * 84));
        const shortDay = t.day.slice(5);
        return `<div class="adm-trend-col" title="${esc(t.day)}: ${t.count}">
          <span class="adm-trend-lbl">${t.count}</span>
          <div class="adm-trend-bar" style="height:${h}px"></div>
          <span class="adm-trend-lbl">${esc(shortDay)}</span>
        </div>`;
      })
      .join('');
  }

  async function loadDashboard() {
    dashError.hidden = true;
    const params = currentFilterParams();
    try {
      const res = await fetch(`/api/admin/waitlist?${params.toString()}`, {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' }
      });
      if (res.status === 401) {
        showLogin();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        dashError.textContent = data?.error || 'Could not load waitlist data.';
        dashError.hidden = false;
        return;
      }

      $('#kpi-total').textContent = String(data.stats.total);
      $('#kpi-today').textContent = String(data.stats.today);
      $('#kpi-week').textContent = String(data.stats.thisWeek);
      $('#kpi-new').textContent = String(data.stats.newCount);

      renderBars($('#chart-roles'), data.stats.byRole, 'role');
      renderBars($('#chart-cities'), data.stats.byCity, 'city');
      renderTrend($('#chart-trend'), data.stats.trend);

      const tbody = $('#adm-table-body');
      const emptyEl = $('#adm-empty');
      if (!data.items || data.items.length === 0) {
        tbody.innerHTML = '';
        emptyEl.hidden = false;
        return;
      }
      emptyEl.hidden = true;
      tbody.innerHTML = data.items
        .map(
          (row) => `<tr>
            <td><strong>${esc(row.full_name)}</strong></td>
            <td>${esc(row.email)}</td>
            <td>${esc(row.role)}</td>
            <td>${esc(row.city || '—')}</td>
            <td><span class="adm-status-pill adm-status--${esc(row.status.toLowerCase())}">${esc(row.status)}</span></td>
            <td>${fmtDate(row.created_at)}</td>
            <td><button type="button" class="btn secondary" style="min-height:34px;padding:0 12px;font-size:.82rem;" data-view-id="${esc(row.id)}">View</button></td>
          </tr>`
        )
        .join('');

      tbody.querySelectorAll('[data-view-id]').forEach((btn) => {
        btn.addEventListener('click', () => openDetail(btn.dataset.viewId));
      });
    } catch {
      dashError.textContent = 'Network error while loading waitlist data.';
      dashError.hidden = false;
    }
  }

  const dialog = $('#adm-detail-dialog');
  const dlgBody = $('#dlg-body');
  $('#dlg-close')?.addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  async function openDetail(id) {
    dlgBody.innerHTML = '<p style="color:var(--ed-muted);">Loading registration…</p>';
    dialog.showModal();
    try {
      const res = await fetch(`/api/admin/waitlist/${encodeURIComponent(id)}`, {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' }
      });
      if (res.status === 401) {
        dialog.close();
        showLogin();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data?.item) {
        dlgBody.innerHTML = `<p class="form-status form-status--error">${esc(data?.error || 'Not found.')}</p>`;
        return;
      }
      const x = data.item;
      const safeLink = (url) => {
        if (!url) return '—';
        try {
          const u = new URL(url);
          if (u.protocol === 'https:' || u.protocol === 'http:') {
            return `<a href="${esc(u.toString())}" target="_blank" rel="noopener noreferrer" style="color:var(--ed-crimson-text);text-decoration:underline;">${esc(u.toString())}</a>`;
          }
        } catch {}
        return '—';
      };

      dlgBody.innerHTML = `
        <dl class="adm-dl">
          <div><dt>Full name</dt><dd>${esc(x.full_name)}</dd></div>
          <div><dt>Email</dt><dd>${esc(x.email)}</dd></div>
          <div><dt>Role</dt><dd>${esc(x.role)}</dd></div>
          <div><dt>City</dt><dd>${esc(x.city || '—')}</dd></div>
          <div class="adm-dl-full"><dt>Primary reason</dt><dd>${esc(x.reason_for_joining)}</dd></div>
          <div class="adm-dl-full"><dt>Skills</dt><dd>${esc(x.skills)}</dd></div>
          <div><dt>LinkedIn</dt><dd>${safeLink(x.linkedin_url)}</dd></div>
          <div><dt>Portfolio / website</dt><dd>${safeLink(x.portfolio_url)}</dd></div>
          <div class="adm-dl-full"><dt>Startup idea / intro</dt><dd>${esc(x.startup_description || '—')}</dd></div>
          <div class="adm-dl-full"><dt>Additional info</dt><dd>${esc(x.additional_information || '—')}</dd></div>
          <div><dt>Registered</dt><dd>${fmtDate(x.created_at)}</dd></div>
          <div><dt>Turnstile verified</dt><dd>${x.turnstile_verified ? 'Yes' : 'No'}</dd></div>
        </dl>
        <div class="adm-status-row">
          <label for="dlg-status-select" style="font-size:0.82rem;font-weight:700;">Update status:</label>
          <select id="dlg-status-select" style="min-height:38px;padding:6px 10px;border:1px solid var(--ed-line-strong);border-radius:3px;background:var(--ed-paper);color:var(--ed-ink);">
            ${STATUS_OPTIONS.map((s) => `<option value="${s}" ${s === x.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
          <button type="button" class="btn join-cta" id="dlg-save-status">Save status</button>
          <span id="dlg-status-msg" style="font-size:0.82rem;color:var(--catalyst-text-muted);"></span>
        </div>
      `;

      $('#dlg-save-status')?.addEventListener('click', async () => {
        const nextStatus = $('#dlg-status-select').value;
        const msg = $('#dlg-status-msg');
        msg.textContent = 'Saving…';
        try {
          const patchRes = await fetch(`/api/admin/waitlist/${encodeURIComponent(id)}`, {
            method: 'PATCH',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ status: nextStatus })
          });
          const body = await patchRes.json().catch(() => null);
          if (!patchRes.ok || !body?.ok) {
            msg.textContent = body?.error || 'Update failed.';
            return;
          }
          msg.textContent = `Updated to ${nextStatus}.`;
          loadDashboard();
        } catch {
          msg.textContent = 'Network error.';
        }
      });
    } catch {
      dlgBody.innerHTML = '<p class="form-status form-status--error">Network error loading details.</p>';
    }
  }

  /* Login form */
  $('#adm-login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    const btn = $('#adm-login-btn');
    btn.disabled = true;
    btn.textContent = 'Signing in…';
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: $('#adm-email').value.trim(),
          password: $('#adm-password').value
        })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        loginError.textContent = data?.error || 'Sign-in failed.';
        loginError.hidden = false;
        return;
      }
      $('#adm-password').value = '';
      showDashboard(data.email);
      loadDashboard();
    } catch {
      loginError.textContent = 'Network error: unable to reach admin API.';
      loginError.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sign in';
    }
  });

  logoutBtn?.addEventListener('click', async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    showLogin();
  });

  $('#adm-filter-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    loadDashboard();
  });

  $('#adm-refresh')?.addEventListener('click', () => loadDashboard());

  $('#adm-export')?.addEventListener('click', async () => {
    const params = currentFilterParams();
    window.location.href = `/api/admin/waitlist/export?${params.toString()}`;
  });

  /* Boot: verify session */
  async function boot() {
    try {
      const res = await fetch('/api/admin/session', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
      if (!res.ok) {
        showLogin();
        return;
      }
      const data = await res.json();
      if (data?.authenticated) {
        showDashboard(data.email);
        loadDashboard();
      } else {
        showLogin();
      }
    } catch {
      showLogin();
    }
  }
  boot();
})();
