/* Fish Tank — illustrative pre-launch marketing preview page (no uploads, no likes/comments, no localStorage app logic). */
(function () {
  'use strict';
  const App = window.CatalystApp;

  const SAMPLE_PITCHES = [
    {
      title: 'Reusable crate loop for neighbourhood grocers',
      startup: 'GreenCart',
      founder: 'Aarav Mehta · Product & Operations',
      sector: 'ClimateTech',
      stage: 'MVP Concept',
      duration: '01:15',
      summary: 'A 75-second introduction showing how independent grocers swap disposable packaging for a shared weekly crate loop.',
      feedbackExample: '“Clear opening hook. In your next cut, show unit economics per crate return cycle.”',
      collaboration: 'Seeking a technical co-founder for route optimization & shop onboarding.'
    },
    {
      title: 'Cash-flow clarity for small B2B teams',
      startup: 'FinLeap',
      founder: 'Rhea Shah · Product Strategy',
      sector: 'FinTech',
      stage: 'Prototype Concept',
      duration: '01:28',
      summary: 'Turning messy bank CSVs into a clear 30-day runway snapshot for early founders without a finance team.',
      feedbackExample: '“Sharp problem statement. Putting one product frame in the first 15 seconds would make it unforgettable.”',
      collaboration: 'Looking to connect with backend engineers interested in B2B finance.'
    },
    {
      title: 'Shorter route from growers to city kitchens',
      startup: 'AgriKart',
      founder: 'Kabir Deshmukh · Supply Chain & Growth',
      sector: 'AgriTech',
      stage: 'Early Pilot Concept',
      duration: '01:05',
      summary: 'A concise one-minute pitch outlining a direct daily ordering workflow between regional growers and urban kitchens.',
      feedbackExample: '“Strong domain knowledge—add a quick line on how you handle spoilage during peak months.”',
      collaboration: 'Open to discussing design and operations partnerships.'
    }
  ];

  App.pages['fish-tank'] = {
    title: 'Fish Tank',
    access: 'public',
    instant: true,
    nav: 'fish-tank.html',
    render: async () => `
      <header class="page-head">
        <div class="container page-head-inner">
          <div>
            <p class="eyebrow">Fish Tank · Planned Feature Preview</p>
            <h1>Pitch in 60–90 seconds. Get honest founder feedback.</h1>
            <p class="lede">A short-form video pitching space designed for founders to introduce what they are building, sharpen their story through constructive peer feedback, and spark collaborations.</p>
          </div>
          <div class="page-head-actions">
            <a class="btn btn-lg btn-join" href="waitlist.html">Join the Waitlist</a>
          </div>
        </div>
      </header>

      <section class="container section" style="padding-top:32px;">
        <p class="notice" style="margin-bottom:28px;"><strong>Illustrative demonstration:</strong> All profiles, pitches, durations and feedback snippets below are fictional concept examples showing how Fish Tank will work after launch. Video uploading and live peer reviews are not active during pre-launch.</p>

        <div class="card-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:22px;">
          ${SAMPLE_PITCHES.map((p) => `
            <article class="ft-card">
              <div class="ft-video-wrap">
                <div class="ft-video-placeholder">
                  <span class="ft-badge ft-badge--dur" style="margin-bottom:10px;">Illustrative pitch · ${p.duration}</span>
                  <strong>${p.startup}</strong>
                  <span>Planned 60–90s video pitch preview</span>
                </div>
              </div>
              <div class="ft-body">
                <div class="ft-meta">
                  <span class="ft-badge">${p.sector}</span>
                  <span class="ft-badge">${p.stage}</span>
                </div>
                <h3>${p.title}</h3>
                <p><strong>${p.founder}</strong></p>
                <p>${p.summary}</p>
                <div class="discuss-bridge" style="margin-top:6px;">
                  <strong>Constructive feedback concept:</strong> ${p.feedbackExample}
                </div>
                <p style="font-size:.86rem;color:var(--catalyst-text-muted);"><strong>Collaboration potential:</strong> ${p.collaboration}</p>
              </div>
            </article>
          `).join('')}
        </div>

        <section class="block block--alt" style="margin-top:48px;border-radius:16px;padding:clamp(28px,4vw,44px);text-align:center;">
          <p class="eyebrow">Coming at launch</p>
          <h2 style="margin:8px 0 12px;">Want to pitch your idea in 60–90 seconds?</h2>
          <p style="max-width:48ch;margin:0 auto 24px;color:var(--catalyst-text-muted);">Join the waitlist to be among the first founders invited when Fish Tank opens.</p>
          <a class="btn btn-lg btn-join" href="waitlist.html">Join the Waitlist</a>
        </section>
      </section>
    `,
    bind: () => {}
  };
})();
