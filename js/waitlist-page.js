/* Dedicated Waitlist page registered on CatalystApp.pages.waitlist
 * Uses the exact original shell, theme tokens, header/footer, and form styling.
 */
(function () {
  'use strict';
  const App = window.CatalystApp;

  App.pages.waitlist = {
    title: 'Join the Waitlist',
    access: 'public',
    instant: true,
    nav: 'waitlist.html',
    render: async () => `
      <section class="container auth-layout" aria-labelledby="waitlist-h">
        <div class="auth-aside">
          <p class="eyebrow">Early Access</p>
          <h1 id="waitlist-h">Your next big thing starts with the right people.</h1>
          <p class="auth-lede">Be among the first to discover a different way to connect, collaborate and build.</p>
          <ul class="auth-points">
            <li>Priority invitations for <strong class="kw">founders &amp; builders</strong></li>
            <li><strong class="kw">Co-founder discovery</strong> based on skills and vision</li>
            <li><strong class="kw">Problem statements</strong> and <strong class="kw">Fish Tank</strong> pitch reviews</li>
          </ul>
          <p class="notice" style="margin-top:24px;">Student talent discovery and investor introductions are planned future stages. See <a class="text-link" href="whats-next.html">What’s next →</a></p>
        </div>

        <div class="card auth-card">
          <div id="wl-success" class="wl-success" hidden role="status" aria-live="polite">
            <h2>You’re on the list.</h2>
            <p>Thanks for your interest in Catalyst. We’ll be in touch as we get closer to launch.</p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <a class="btn join-cta" href="startups.html">Explore Discover</a>
              <a class="btn secondary" href="fish-tank.html">Visit Fish Tank</a>
            </div>
          </div>

          <form id="wl-form" class="wl-grid" novalidate>
            <h2 class="full" style="margin:0 0 4px;">Join CATALYST</h2>

            <div class="field" data-field="full_name">
              <label for="wl-name">Full name <span class="req" aria-hidden="true">*</span></label>
              <input id="wl-name" name="full_name" type="text" required autocomplete="name" placeholder="Your name" aria-describedby="wl-name-err">
              <p class="field-error" id="wl-name-err" hidden></p>
            </div>

            <div class="field" data-field="email">
              <label for="wl-email">Email address <span class="req" aria-hidden="true">*</span></label>
              <input id="wl-email" name="email" type="email" required autocomplete="email" placeholder="you@domain.com" aria-describedby="wl-email-err">
              <p class="field-error" id="wl-email-err" hidden></p>
            </div>

            <div class="field" data-field="role">
              <label for="wl-role">Primary professional role <span class="req" aria-hidden="true">*</span></label>
              <select id="wl-role" name="role" required aria-describedby="wl-role-err">
                <option value="">Select your role</option>
                <option value="Aspiring Founder">Aspiring Founder</option>
                <option value="Existing Founder">Existing Founder</option>
                <option value="Developer / Engineer">Developer / Engineer</option>
                <option value="Business / Strategy">Business / Strategy</option>
                <option value="Product / Design">Product / Design</option>
                <option value="Marketing / Growth">Marketing / Growth</option>
                <option value="Other">Other</option>
              </select>
              <p class="field-error" id="wl-role-err" hidden></p>
            </div>

            <div class="field" data-field="reason_for_joining">
              <label for="wl-reason">Primary reason for joining <span class="req" aria-hidden="true">*</span></label>
              <select id="wl-reason" name="reason_for_joining" required aria-describedby="wl-reason-err">
                <option value="">Select a reason</option>
                <option value="Looking for a co-founder">Looking for a co-founder</option>
                <option value="Looking for someone to join my startup">Looking for someone to join my startup</option>
                <option value="Have an idea and want to build a team">Have an idea and want to build a team</option>
                <option value="Want to meet other founders">Want to meet other founders</option>
                <option value="Want to participate in startup discussions">Want to participate in startup discussions</option>
              </select>
              <p class="field-error" id="wl-reason-err" hidden></p>
            </div>

            <div class="field full" data-field="skills">
              <label for="wl-skills">Skills and areas of expertise <span class="req" aria-hidden="true">*</span></label>
              <input id="wl-skills" name="skills" type="text" required placeholder="e.g. Full-stack engineering, Product design, Go-to-market" aria-describedby="wl-skills-help wl-skills-err">
              <p class="field-help" id="wl-skills-help">Separate multiple skills with commas.</p>
              <p class="field-error" id="wl-skills-err" hidden></p>
            </div>

            <button type="button" class="wl-opt-toggle" id="wl-opt-toggle" aria-expanded="false" aria-controls="wl-opt-fields">
              <span>Add optional details (LinkedIn, portfolio, startup idea, city)</span>
              <span aria-hidden="true" id="wl-opt-icon">+</span>
            </button>

            <div class="wl-opt-group" id="wl-opt-fields" hidden>
              <div class="field" data-field="linkedin_url">
                <label for="wl-linkedin">LinkedIn profile <span class="opt">(optional)</span></label>
                <input id="wl-linkedin" name="linkedin_url" type="url" placeholder="https://linkedin.com/in/..." aria-describedby="wl-linkedin-err">
                <p class="field-error" id="wl-linkedin-err" hidden></p>
              </div>
              <div class="field" data-field="portfolio_url">
                <label for="wl-portfolio">Website or portfolio <span class="opt">(optional)</span></label>
                <input id="wl-portfolio" name="portfolio_url" type="url" placeholder="https://..." aria-describedby="wl-portfolio-err">
                <p class="field-error" id="wl-portfolio-err" hidden></p>
              </div>
              <div class="field full">
                <label for="wl-city">City <span class="opt">(optional)</span></label>
                <input id="wl-city" name="city" type="text" autocomplete="address-level2" placeholder="e.g. Mumbai, Bengaluru, Remote">
              </div>
              <div class="field full">
                <label for="wl-startup">Startup idea or short introduction <span class="opt">(optional)</span></label>
                <textarea id="wl-startup" name="startup_description" rows="2" maxlength="1000" placeholder="What are you building or exploring?"></textarea>
              </div>
              <div class="field full">
                <label for="wl-additional">Additional information <span class="opt">(optional)</span></label>
                <textarea id="wl-additional" name="additional_information" rows="2" maxlength="1000" placeholder="Anything else you’d like to share."></textarea>
              </div>
            </div>

            <div class="field check full" data-field="consent_given">
              <label class="check-row" for="wl-consent">
                <input id="wl-consent" name="consent_given" type="checkbox" required aria-describedby="wl-consent-err">
                <span>I agree to the <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a> and consent to Catalyst storing my details for the waitlist.</span>
              </label>
              <p class="field-error" id="wl-consent-err" hidden></p>
            </div>

            <div class="wl-turnstile-wrap">
              <div id="turnstile-container"></div>
              <p class="field-error" id="wl-turnstile-err" hidden></p>
            </div>

            <p class="form-status full" id="wl-status" hidden role="alert"></p>

            <div class="form-actions full" style="margin-top:4px;">
              <button type="submit" class="btn btn-lg btn-join" id="wl-submit" style="width:100%;">Join the Waitlist</button>
            </div>
          </form>
        </div>
      </section>
    `,
    bind: (root) => {
      const form = root.querySelector('#wl-form');
      const submitBtn = root.querySelector('#wl-submit');
      const statusEl = root.querySelector('#wl-status');
      const successEl = root.querySelector('#wl-success');
      const optToggle = root.querySelector('#wl-opt-toggle');
      const optFields = root.querySelector('#wl-opt-fields');
      const optIcon = root.querySelector('#wl-opt-icon');
      const turnstileBox = root.querySelector('#turnstile-container');
      const turnstileErr = root.querySelector('#wl-turnstile-err');

      optToggle?.addEventListener('click', () => {
        const open = optFields.hidden;
        optFields.hidden = !open;
        optToggle.setAttribute('aria-expanded', String(open));
        optIcon.textContent = open ? '−' : '+';
      });

      let siteKey = '';
      let widgetId = null;
      let turnstileToken = '';
      let configured = false;
      let busy = false;

      const setNote = (text) => {
        turnstileBox.innerHTML = '';
        const p = document.createElement('p');
        p.className = 'wl-turnstile-note';
        p.textContent = text;
        turnstileBox.append(p);
      };

      const renderWidget = () => {
        if (!siteKey || !window.turnstile?.render) return;
        turnstileBox.innerHTML = '';
        widgetId = window.turnstile.render(turnstileBox, {
          sitekey: siteKey,
          theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
          callback: (t) => { turnstileToken = t; turnstileErr.hidden = true; },
          'expired-callback': () => { turnstileToken = ''; },
          'error-callback': () => { turnstileToken = ''; turnstileErr.textContent = 'Verification failed to load. Please retry.'; turnstileErr.hidden = false; }
        });
      };

      fetch('/api/config', { headers: { Accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : null))
        .then((cfg) => {
          siteKey = typeof cfg?.turnstileSiteKey === 'string' ? cfg.turnstileSiteKey.trim() : '';
          if (!siteKey) {
            setNote('Turnstile verification is not configured yet. Locally, copy .dev.vars.example to .dev.vars and run `npx wrangler dev`. On Cloudflare, set TURNSTILE_SITE_KEY in wrangler.jsonc.');
            return;
          }
          configured = true;
          if (window.turnstile?.render) { renderWidget(); return; }
          const s = document.createElement('script');
          s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
          s.async = true; s.defer = true;
          s.onload = renderWidget;
          s.onerror = () => setNote('Could not load Cloudflare Turnstile script. Check your internet connection or ad blocker.');
          document.head.append(s);
        })
        .catch(() => setNote('Waitlist backend is not running at this URL. Start it locally with `npx wrangler dev` (http://localhost:8787/waitlist.html) or deploy to Cloudflare.'));

      const setErr = (field, msg) => {
        if (field === 'turnstile') { turnstileErr.textContent = msg; turnstileErr.hidden = false; return null; }
        const wrap = form.querySelector(`[data-field="${field}"]`);
        if (!wrap) return null;
        const input = wrap.querySelector('input,select,textarea');
        const err = wrap.querySelector('.field-error');
        if (input) input.setAttribute('aria-invalid', 'true');
        if (err) { err.textContent = msg; err.hidden = false; }
        return input;
      };
      const clearErrs = () => {
        form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
        form.querySelectorAll('.field-error').forEach((el) => { el.hidden = true; el.textContent = ''; });
        turnstileErr.hidden = true;
        statusEl.hidden = true; statusEl.textContent = ''; statusEl.className = 'form-status full';
      };
      const showStatus = (msg, kind = 'error') => {
        statusEl.textContent = msg;
        statusEl.className = `form-status full form-status--${kind}`;
        statusEl.hidden = false;
      };

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (busy) return;
        clearErrs();

        const fd = new FormData(form);
        const payload = {
          full_name: String(fd.get('full_name') || '').trim(),
          email: String(fd.get('email') || '').trim().toLowerCase(),
          role: String(fd.get('role') || '').trim(),
          reason_for_joining: String(fd.get('reason_for_joining') || '').trim(),
          skills: String(fd.get('skills') || '').trim(),
          linkedin_url: String(fd.get('linkedin_url') || '').trim(),
          portfolio_url: String(fd.get('portfolio_url') || '').trim(),
          city: String(fd.get('city') || '').trim(),
          startup_description: String(fd.get('startup_description') || '').trim(),
          additional_information: String(fd.get('additional_information') || '').trim(),
          consent_given: root.querySelector('#wl-consent').checked,
          source: 'waitlist_page',
          turnstile_token: turnstileToken
        };

        const errs = {};
        if (payload.full_name.length < 2) errs.full_name = 'Enter your full name.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) errs.email = 'Enter a valid email address.';
        if (!payload.role) errs.role = 'Choose your primary professional role.';
        if (!payload.reason_for_joining) errs.reason_for_joining = 'Select your primary reason for joining.';
        if (!payload.skills) errs.skills = 'Add at least one skill or area of expertise.';
        if (!payload.consent_given) errs.consent_given = 'Please accept the Privacy Policy to join.';
        if (configured && !turnstileToken) errs.turnstile = 'Please complete the verification check above.';

        const keys = Object.keys(errs);
        if (keys.length) {
          let first = null;
          keys.forEach((k) => { const el = setErr(k, errs[k]); if (!first && el) first = el; });
          first?.focus();
          showStatus('Please fix the highlighted fields and try again.');
          return;
        }

        busy = true;
        const orig = submitBtn.textContent;
        submitBtn.disabled = true; submitBtn.textContent = 'Submitting…'; submitBtn.setAttribute('aria-busy', 'true');
        try {
          const res = await fetch('/api/waitlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload)
          });
          const body = await res.json().catch(() => null);
          if (res.ok && body?.ok === true) {
            form.hidden = true;
            successEl.hidden = false;
            form.reset();
            turnstileToken = '';
            if (widgetId !== null && window.turnstile?.reset) try { window.turnstile.reset(widgetId); } catch {}
            return;
          }
          if (body?.errors) Object.entries(body.errors).forEach(([k, v]) => setErr(k, String(v)));
          else if (body?.field) setErr(body.field, body.error || 'Please check this field.');
          if (body?.code === 'TURNSTILE_FAILED' && widgetId !== null && window.turnstile?.reset) {
            turnstileToken = '';
            try { window.turnstile.reset(widgetId); } catch {}
          }
          showStatus(body?.error || 'Could not save your registration. Please try again.');
        } catch {
          showStatus('Network error: could not reach /api/waitlist. Make sure the Cloudflare Worker is running.');
        } finally {
          busy = false;
          submitBtn.disabled = false; submitBtn.textContent = orig; submitBtn.removeAttribute('aria-busy');
        }
      });
    }
  };
})();
