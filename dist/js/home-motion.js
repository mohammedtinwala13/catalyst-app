/*
 * CATALYST homepage, preserving the original WebGL particle story & UI design system.
 * Student and Investor categories are removed from current product positioning and moved to future roadmap stages.
 * Includes the live Cloudflare Workers + D1 + Turnstile waitlist form inside #waitlist.
 */
(function () {
  'use strict';
  const App = window.CatalystApp, Story = window.CatalystStory;
  const kw = (t) => `<strong class="kw">${t}</strong>`;

  const SECTIONS = [
    ['discover', 'Discover'],
    ['discuss', 'Discussions'],
    ['how-it-works', 'How it works'],
    ['roadmap', "What's coming"],
    ['waitlist', 'Join waitlist']
  ];

  function jumpBar() {
    return `<nav class="jump" aria-label="Jump to a section"><div class="container jump-inner"><span class="jump-label">Jump to</span><ul>${SECTIONS.map(([id, label]) => `<li><a href="#${id}" data-jump="${id}">${label}</a></li>`).join('')}</ul></div></nav>`;
  }

  /* ---------- the original scroll story ---------- */
  function story() {
    const chapter = (id, side, title, text, href, link) => `<section class="chapter chapter--${side}" aria-labelledby="${id}-h"><div class="container"><div class="chapter-copy">
      <h2 id="${id}-h">${title}</h2><p>${text}</p><a class="text-link" href="${href}">${link}</a></div></div></section>`;

    return `<div class="hero story">
      <div class="story-stage">
        <div class="story-glow" aria-hidden="true"></div>
        <canvas class="story-canvas" aria-hidden="true"></canvas>
        <div class="story-mark" aria-hidden="true"><svg viewBox="150 110 220 160"><path d="${Story.MARK_PATH}" fill="currentColor"/></svg></div>
        <ul class="story-nodes" aria-hidden="true"><li>Founders</li><li>Co-founders</li><li>Builders</li></ul>
        <p class="story-hint" aria-hidden="true">Scroll to connect</p>
        <button type="button" class="story-pause" aria-pressed="false">Pause motion</button>
      </div>
      <div class="story-chapters">
        <section class="chapter chapter--intro" id="top" aria-labelledby="hero-title"><div class="container"><div class="chapter-copy">
          <h1 id="hero-title"><span>Great ideas need the</span> <span>right people.</span></h1>
          <p class="hero-lede">CATALYST is a ${kw('social network for people who build')}. Discover ambitious individuals, find your potential ${kw('co-founder')}, discuss real ${kw('problem statements')} and build something meaningful together.</p>
          <div class="hero-actions"><a class="btn btn-lg btn-join" href="#waitlist">Join the Waitlist</a><a class="btn btn-lg secondary" href="#discover">Explore Catalyst</a></div>
        </div></div></section>
        ${chapter('problem', 'right', 'Building something shouldn’t mean building alone.', 'Finding the right co-founder is hard. Valuable ideas stay scattered across disconnected communities. Connections rarely turn into real startup collaborations.', '#discover', 'Explore Discover')}
        ${chapter('lift', 'left', 'Problems bring people together.', 'Post real challenges, exchange knowledge, upvote useful answers, and turn someone who helped solve your problem into a collaborator or co-founder.', '#discuss', 'See Discussions')}
        <section class="chapter chapter--finale" aria-labelledby="finale-h"><div class="container"><div class="chapter-copy">
          <svg class="finale-mark" viewBox="150 110 220 160" aria-hidden="true"><path d="${Story.MARK_PATH}" fill="currentColor"/></svg>
          <h2 id="finale-h">Don’t just network. Build something together.</h2>
          <p class="tagline">DISCOVER • DISCUSS • CONNECT • BUILD</p>
          <a class="btn btn-lg btn-join" href="#waitlist">Join the Waitlist</a>
        </div></div></section>
      </div>
    </div>`;
  }

  /* ---------- Core pillars (original .aud-list layout) ---------- */
  function pillars() {
    const col = (id, index, name, who, points, extra = '') => `<article class="aud" id="${id}" tabindex="-1" aria-labelledby="${id}-h">
      <div class="aud-head"><p class="eyebrow">${index}</p><h3 id="${id}-h">${name}</h3><p>${who}</p></div>
      <ul class="points">${points.map((p) => `<li>${p}</li>`).join('')}</ul>
      ${extra}</article>`;

    return `<section class="block" id="what-we-do" aria-labelledby="what-h"><div class="container">
      <div class="block-head reveal"><h2 id="what-h">What you can do on CATALYST</h2><p>Two focused workflows built to turn meaningful connections into startup collaborations.</p></div>
      <div class="aud-list aud-list--two reveal">
        ${col('discover', '01 — DISCOVER', 'Find your people.', 'Discover compatible co-founders based on skills, interests, ambitions, startup ideas and working preferences.', [
          `${kw('Swipeable founder profiles')} built for builder discovery`,
          `${kw('Skill compatibility')} and complementary strengths`,
          `${kw('Shared interests')} and startup vision alignment`,
          `Direct ${kw('connection requests')} to start building`
        ], '<a class="btn aud-cta" href="#waitlist">Join the Waitlist</a>')}
        ${col('discuss', '02 — DISCUSS', 'Problems bring people together.', 'A dedicated space for entrepreneurs to discuss challenges, exchange knowledge and connect with people who can help.', [
          `${kw('Problem statements')} and open startup discussions`,
          `Technical and business questions with ${kw('community responses')}`,
          `${kw('Upvoting')} useful answers and marking ${kw('Solution accepted')}`,
          `${kw('Collaborator discovery')} straight from helpful replies`
        ], '<p class="discuss-bridge"><strong>From answer to co-founder:</strong> When someone helps solve a real problem on your thread, connect directly to explore building together.</p>')}
      </div></div></section>`;
  }

  /* ---------- How it works (original .steps layout) ---------- */
  function how() {
    const steps = [
      ['Create your founder profile', 'Share your skills, interests, working style and what you want to build.'],
      ['Discover compatible people', 'Browse builders who complement your strengths and share your ambition.'],
      ['Discuss problems and ideas', 'Post challenges, share solutions and see how potential partners think.'],
      ['Connect and start building', 'Send a connection request and turn sharp conversations into real collaborations.']
    ];
    return `<section class="block block--alt" id="how-it-works" tabindex="-1" aria-labelledby="how-h"><div class="container">
      <div class="block-head reveal"><h2 id="how-h">How it works</h2></div>
      <ol class="steps steps--four reveal">${steps.map(([h, d], i) => `<li><span class="step-n" aria-hidden="true">${i + 1}</span><h3>${h}</h3><p>${d}</p></li>`).join('')}</ol>
    </div></section>`;
  }

  /* ---------- Why Catalyst ---------- */
  function whyCatalyst() {
    const rows = [
      ['LinkedIn', 'Professional networking.', 'Careers', false],
      ['Reddit', 'General discussions and communities.', 'Forums', false],
      ['Discord', 'Community communication.', 'Channels', false],
      ['WhatsApp', 'Direct communication.', 'Messaging', false],
      ['CATALYST', 'Founder discovery, problem-solving and meaningful startup collaborations.', 'Building', true]
    ];
    return `<section class="block" id="why-catalyst" tabindex="-1" aria-labelledby="why-h"><div class="container">
      <div class="block-head reveal"><h2 id="why-h">More than a network. A place to build.</h2><p>Purpose-built for people who want to start and build startups together.</p></div>
      <div class="reveal" role="table" aria-label="Platform purpose comparison">
        ${rows.map(([name, desc, tag, hl]) => `<div class="why-row${hl ? ' why-row--catalyst' : ''}" role="row"><strong role="cell">${name}</strong><span role="cell">${desc}</span><small role="cell">${tag}</small></div>`).join('')}
      </div>
    </div></section>`;
  }

  /* ---------- Roadmap (Student & Investor strictly in future stages) ---------- */
  function roadmap() {
    const stage = (cls, status, label, title, items) => `<article class="aud ${cls}">
      <div class="aud-head"><span class="roadmap-status">${status}</span><p class="eyebrow">${label}</p><h3>${title}</h3></div>
      <ul class="points">${items.map((x) => `<li>${x}</li>`).join('')}</ul>
    </article>`;
    return `<section class="block block--alt" id="roadmap" tabindex="-1" aria-labelledby="roadmap-h"><div class="container">
      <div class="block-head reveal"><h2 id="roadmap-h">Where we’re headed.</h2><p>We’re starting with founder discovery and meaningful connections. Our long-term vision is to build an ecosystem that supports founders throughout their entrepreneurial journey.</p></div>
      <div class="aud-list reveal">
        ${stage('aud--now', 'Current focus', 'NOW — FIND', 'Founder Discovery', [
          'Co-founder matching', 'Founder discovery', 'Problem statements', 'Discussions', 'Founder networking'
        ])}
        ${stage('aud--next', 'Planned', 'NEXT — BUILD', 'Talent & Tools', [
          'Student talent discovery', 'Startup internships', 'Startup challenges', 'Collaboration tools', 'Founder resources'
        ])}
        ${stage('aud--later', 'Long-term vision', 'LATER — GROW', 'Capital & Ecosystem', [
          'Investor discovery', 'Startup-investor introductions', 'Funding opportunities', 'Startup ecosystem partnerships'
        ])}
      </div>
      <p class="notice" style="margin-top:24px;">Student opportunities and investor services are planned future roadmap stages and are not part of the current release.</p>
    </div></section>`;
  }

  /* ---------- Final CTA + Real Cloudflare Waitlist Form ---------- */
  function waitlistSection() {
    return `<section class="join" id="waitlist" tabindex="-1" aria-labelledby="waitlist-h"><div class="container">
      <h2 id="waitlist-h">Your next big thing starts with the right people.</h2>
      <p>Be among the first to discover a different way to connect, collaborate and build.</p>

      <div class="wl-card">
        <div id="wl-success" class="wl-success" hidden role="status" aria-live="polite">
          <h3>You’re on the list.</h3>
          <p>Thanks for your interest in Catalyst. We’ll be in touch as we get closer to launch.</p>
          <button type="button" class="btn secondary" id="wl-reset">Done</button>
        </div>

        <form id="wl-form" class="wl-grid" novalidate>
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
    </div></section>`;
  }

  App.homeHtml = () => `<div class="home">${story()}${jumpBar()}${pillars()}${how()}${whyCatalyst()}${roadmap()}${waitlistSection()}</div>`;

  App.pages.home = {
    title: 'Great ideas need the right people.', access: 'public', instant: true,
    render: async () => App.homeHtml(),
    bind: () => initHome()
  };

  function initHome() {
    Story.mount(document.querySelector('.story'));

    /* Jump bar tracking */
    const links = [...document.querySelectorAll('.jump a')];
    const targets = SECTIONS.map(([id]) => document.getElementById(id));
    const setCurrent = (id) => links.forEach((a) => {
      const on = a.dataset.jump === id;
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      if (on) { const bar = a.closest('ul'); if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2 }); }
    });
    document.querySelector('.jump').addEventListener('click', (e) => {
      const a = e.target.closest('a[data-jump]'); if (!a) return;
      const t = document.getElementById(a.dataset.jump); if (!t) return;
      current = chosen = a.dataset.jump;
      setCurrent(current);
      requestAnimationFrame(() => t.focus({ preventScroll: true }));
    });
    const hero = document.querySelector('.story');
    let current = '', chosen = '';
    const pick = () => {
      const line = window.innerHeight * 0.4; let found = '', foundTop = -Infinity;
      targets.forEach((t) => {
        if (!t) return;
        const top = t.getBoundingClientRect().top;
        if (top <= line && (top > foundTop + 1 || (t.id === chosen && top > foundTop - 1))) { found = t.id; foundTop = top; }
      });
      if (hero.getBoundingClientRect().bottom > line) found = '';
      if (found !== current) { current = found; setCurrent(found); }
    };
    let queued = false;
    addEventListener('scroll', () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; pick(); }); }, { passive: true });
    pick();

    /* Scroll reveal */
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }), { rootMargin: '0px 0px -12% 0px' });
      document.querySelectorAll('.reveal').forEach((el) => {
        if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('will-reveal'); io.observe(el); }
      });
    }

    initWaitlistForm();
  }

  /* ---------- Cloudflare Turnstile + Waitlist API ---------- */
  function initWaitlistForm() {
    const form = document.getElementById('wl-form');
    if (!form) return;
    const submitBtn = document.getElementById('wl-submit');
    const statusEl = document.getElementById('wl-status');
    const successEl = document.getElementById('wl-success');
    const optToggle = document.getElementById('wl-opt-toggle');
    const optFields = document.getElementById('wl-opt-fields');
    const optIcon = document.getElementById('wl-opt-icon');
    const turnstileBox = document.getElementById('turnstile-container');
    const turnstileErr = document.getElementById('wl-turnstile-err');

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
        if (!siteKey) { setNote('Turnstile verification loads once TURNSTILE_SITE_KEY is configured.'); return; }
        configured = true;
        if (window.turnstile?.render) { renderWidget(); return; }
        const s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async = true; s.defer = true;
        s.onload = renderWidget;
        s.onerror = () => setNote('Could not load Cloudflare Turnstile.');
        document.head.append(s);
      })
      .catch(() => setNote('Bot verification requires the Cloudflare Worker backend (npx wrangler dev or deployed Worker).'));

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
        consent_given: document.getElementById('wl-consent').checked,
        source: 'landing_page',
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
        if (body?.errors) {
          Object.entries(body.errors).forEach(([k, v]) => setErr(k, String(v)));
        } else if (body?.field) {
          setErr(body.field, body.error || 'Please check this field.');
        }
        if (body?.code === 'TURNSTILE_FAILED' && widgetId !== null && window.turnstile?.reset) {
          turnstileToken = '';
          try { window.turnstile.reset(widgetId); } catch {}
        }
        showStatus(body?.error || 'Could not save your registration. Please try again.');
      } catch {
        showStatus('Network error: could not reach the waitlist server.');
      } finally {
        busy = false;
        submitBtn.disabled = false; submitBtn.textContent = orig; submitBtn.removeAttribute('aria-busy');
      }
    });

    document.getElementById('wl-reset')?.addEventListener('click', () => {
      successEl.hidden = true;
      form.hidden = false;
      clearErrs();
    });
  }
})();
