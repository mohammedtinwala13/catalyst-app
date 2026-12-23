/* CATALYST pre-launch marketing pages.
 * All pages here are informational previews directing visitors to the waitlist (/waitlist).
 * Student and investor features are clearly marked as planned future roadmap items (whats-next.html).
 * The ONLY live functional feature in pre-launch is the waitlist registration system.
 */
const A = (s) => document.querySelector(s);

function roadmapBanner(label, heading, body) {
  return `<section class="splash-small"><div class="container"><span class="eyebrow">${label}</span><h1>${heading}</h1><p class="lede">${body}</p><div class="hero-actions" style="margin-top:24px;"><a class="btn join-cta" href="waitlist.html">Join the Waitlist</a><a class="btn secondary" href="whats-next.html">View full roadmap →</a></div></div></section>`;
}

function studentLanding() {
  return roadmapBanner(
    'Planned Stage · NEXT — BUILD',
    'Student talent discovery is part of our future roadmap.',
    'Today, Catalyst is focused exclusively on founders and aspiring founders—co-founder matching, discussions, and Fish Tank pitch reviews. Student internships, freelance projects, and startup challenges are planned for a future release.'
  );
}

function investorLanding() {
  return roadmapBanner(
    'Long-Term Vision · LATER — GROW',
    'Investor discovery & introductions are planned for a later stage.',
    'Today, Catalyst is focused exclusively on founders and aspiring founders building teams together. Investor discovery, startup-investor introductions, and funding opportunities are planned long-term initiatives.'
  );
}

function aboutPage() {
  return `<section class="splash-small"><div class="container"><span class="eyebrow">About CATALYST</span><h1>The Social Network for People Who Build.</h1><p class="lede">Don’t just network. Build something together. Catalyst brings aspiring and existing founders closer to compatible co-founders, real startup discussions, and pitch feedback.</p><div class="hero-actions" style="margin-top:24px;"><a class="btn join-cta" href="waitlist.html">Join the Waitlist</a></div></div></section>
  <section class="section container"><div class="section-head"><span class="eyebrow">The disconnect</span><h2>Great ideas need the right people.</h2><p class="lede">Most networks optimize for updates and reach. Catalyst is purpose-built for finding a co-founder, discussing real problems, and turning conversations into startups.</p></div>
  <div class="card-grid">
    <article class="feature-card"><h3>01 · Discover</h3><p>Explore compatible co-founder profiles based on skills, interests, ambitions and working style.</p><p style="margin-top:12px;"><a class="text-link" href="startups.html">Preview Discover →</a></p></article>
    <article class="feature-card"><h3>02 · Discussions</h3><p>Share problem statements, exchange practical answers, and discover collaborators from helpful replies.</p><p style="margin-top:12px;"><a class="text-link" href="problem-statements.html">Preview Discussions →</a></p></article>
    <article class="feature-card"><h3>03 · Fish Tank</h3><p>Pitch what you’re building in 60–90 seconds and collect constructive peer feedback from other founders.</p><p style="margin-top:12px;"><a class="text-link" href="fish-tank.html">Preview Fish Tank →</a></p></article>
  </div></section>
  <section class="section tint"><div class="container"><div class="section-head"><span class="eyebrow">Founding team</span><h2>Built for founders, from day one.</h2></div><div class="card-grid"><article class="person-card"><h3>Uzayr</h3><p>Founder &amp; CEO</p></article><article class="person-card"><h3>Mohammed Tinwala</h3><p>Co-founder &amp; CTO</p></article><article class="person-card"><h3>CATALYST</h3><p>Pre-launch · Mumbai, India</p></article></div></div></section>`;
}

function howPage() {
  return `<section class="splash-small"><div class="container"><span class="eyebrow">How it works</span><h1>Four steps from idea to working team.</h1><p class="lede">A clear look at the intended founder journey once Catalyst launches.</p><div class="hero-actions" style="margin-top:24px;"><a class="btn join-cta" href="waitlist.html">Join the Waitlist</a></div></div></section>
  <section class="section container"><div class="steps steps--four">${[
    ['Create your founder profile', 'Share your skills, startup interests, ambitions and working preferences.'],
    ['Discover compatible people', 'Browse founders who complement your strengths on Discover.'],
    ['Discuss problems & pitch', 'Share challenges in Discussions or post a 60–90 second pitch in Fish Tank.'],
    ['Connect & build together', 'Turn sharp conversations and peer feedback into real startup collaborations.']
  ].map((x) => `<article class="step-card"><h3>${x[0]}</h3><p>${x[1]}</p></article>`).join('')}</div></section>
  <section class="section tint"><div class="container"><div class="section-head"><span class="eyebrow">Why Catalyst</span><h2>More than a network. A place to build.</h2></div><div class="card-grid">${[
    ['LinkedIn', 'Professional networking and career history.'],
    ['Reddit', 'General discussions and broad communities.'],
    ['Discord', 'Real-time community channels and group chat.'],
    ['WhatsApp', 'Direct messaging once you know who to reach.'],
    ['CATALYST', 'Founder discovery, problem-solving, pitch reviews and meaningful startup collaborations.']
  ].map(([n, d]) => `<article class="feature-card"><h3>${n}</h3><p>${d}</p></article>`).join('')}</div><p style="margin-top:28px;"><a class="btn join-cta" href="waitlist.html">Join the Waitlist</a></p></div></section>`;
}

function whatsNextPage() {
  return `<section class="splash-small"><div class="container"><span class="eyebrow">What’s Next · Roadmap</span><h1>Where we’re headed.</h1><p class="lede">We’re launching with founder discovery, discussions, and Fish Tank. Student talent and investor services are clearly planned future stages—not part of the current launch.</p><div class="hero-actions" style="margin-top:24px;"><a class="btn join-cta" href="waitlist.html">Join the Waitlist</a></div></div></section>
  <section class="section container"><div class="aud-list">
    <article class="aud aud--now"><div class="aud-head"><span class="roadmap-status">Current focus</span><p class="eyebrow">NOW — FIND</p><h3>Founders &amp; Discovery</h3></div><ul class="points"><li>Co-founder matching</li><li>Founder discovery (<a class="text-link" href="startups.html">preview</a>)</li><li>Problem statements &amp; discussions (<a class="text-link" href="problem-statements.html">preview</a>)</li><li>Fish Tank 60–90s pitches (<a class="text-link" href="fish-tank.html">preview</a>)</li><li>Founder networking</li></ul><a class="btn aud-cta" href="waitlist.html">Join the Waitlist</a></article>
    <article class="aud aud--next"><div class="aud-head"><span class="roadmap-status">Planned</span><p class="eyebrow">NEXT — BUILD</p><h3>Talent &amp; Tools</h3></div><ul class="points"><li>Student talent &amp; internships (<a class="text-link" href="students.html">planned overview</a>)</li><li>Startup challenges</li><li>Collaboration tools</li><li>College E-Cells (<a class="text-link" href="ecells.html">planned preview</a>)</li><li>Founder learning resources (<a class="text-link" href="learning.html">planned preview</a>)</li><li>Incorporation support (<a class="text-link" href="incorporation.html">planned preview</a>)</li></ul></article>
    <article class="aud aud--later"><div class="aud-head"><span class="roadmap-status">Long-term vision</span><p class="eyebrow">LATER — GROW</p><h3>Capital &amp; Ecosystem</h3></div><ul class="points"><li>Investor discovery (<a class="text-link" href="investors.html">planned overview</a>)</li><li>Startup-investor introductions</li><li>Funding opportunities</li><li>Startup ecosystem partnerships</li></ul></article>
  </div></section>`;
}

function problemsPage() {
  const examples = [
    ['How should we handle GST invoicing for early B2B SaaS pilots?', 'SaaS · Operations & Billing', '“Start with automated templates tied to payment webhooks before writing custom tax logic.”', 'Solution accepted · Illustrative reply'],
    ['Making reusable packaging practical for neighbourhood food delivery', 'ClimateTech · Supply Chain', '“Pilot with 3 high-frequency cafes in a 1km radius first to measure crate return rates.”', 'Helpful insight · Illustrative reply'],
    ['Finding early design partners without a large outbound budget', 'B2B · Go-to-Market', '“Share a crisp problem teardown directly with founders facing the workflow pain weekly.”', 'Helpful insight · Illustrative reply']
  ];
  return `<section class="splash-small"><div class="container"><span class="eyebrow">Discussions · Planned Feature Preview</span><h1>Problems bring people together.</h1><p class="lede">A dedicated space where founders will share real problem statements, discuss ideas, upvote useful answers, and discover collaborators from helpful replies.</p><div class="hero-actions" style="margin-top:24px;"><a class="btn join-cta" href="waitlist.html">Join the Waitlist</a></div></div></section>
  <section class="section container"><p class="notice" style="margin-bottom:24px;"><strong>Illustrative preview:</strong> Sample problem statements and responses below demonstrate the planned Discussions workflow. Live posting, upvoting, and messaging launch after pre-launch.</p>
  ${examples.map(([title, meta, reply, badge]) => `<article class="feature-card" style="margin-bottom:16px;"><span class="pill">${meta}</span><h3 style="margin-top:10px;">${title}</h3><div class="discuss-bridge" style="margin-top:12px;"><strong>${badge}:</strong> ${reply}</div><p style="margin-top:12px;color:var(--catalyst-text-muted);font-size:.88rem;">On launch, founders can move directly from a helpful answer to a collaborator connection request.</p></article>`).join('')}
  <p style="margin-top:24px;"><a class="btn join-cta" href="waitlist.html">Join the Waitlist</a></p></section>`;
}

function learningPage() {
  return roadmapBanner(
    'Planned Feature · NEXT — BUILD',
    'Founder learning resources are coming later.',
    'Practical workshops, teardown guides, and early-stage playbooks are planned as part of our NEXT — BUILD roadmap stage.'
  );
}

function ecellsPage() {
  return roadmapBanner(
    'Planned Feature · NEXT — BUILD',
    'College E-Cell communities are coming later.',
    'Local campus founder circles and cross-college startup showcases are planned for a future roadmap stage—not part of the initial launch.'
  );
}

function incorporationPage() {
  return roadmapBanner(
    'Planned Feature · NEXT — BUILD',
    'Startup incorporation & support resources are coming later.',
    'Curated guidance around company registration, legal documentation, and compliance is planned for our NEXT — BUILD stage.'
  );
}

function contactPage() {
  return `<section class="splash-small"><div class="container"><span class="eyebrow">Contact</span><h1>Get in touch with the CATALYST team.</h1><p class="lede">Questions about the upcoming launch or partnerships? Reach us at <a class="text-link" href="mailto:hello@catalyst.example">hello@catalyst.example</a> or join the waitlist for early access.</p><div class="hero-actions" style="margin-top:24px;"><a class="btn join-cta" href="waitlist.html">Join the Waitlist</a></div></div></section>`;
}

function legacyContent(p) {
  switch (p) {
    case 'whats-next': return whatsNextPage();
    case 'students': return studentLanding();
    case 'investors': return investorLanding();
    case 'investor-dashboard': return investorLanding();
    case 'student-dashboard': return studentLanding();
    case 'about': return aboutPage();
    case 'how-it-works': return howPage();
    case 'problem-statements': return problemsPage();
    case 'learning': return learningPage();
    case 'ecells': return ecellsPage();
    case 'incorporation': return incorporationPage();
    case 'contact': return contactPage();
    case 'messages':
      return `<section class="container section"><p class="eyebrow">Planned Feature</p><h1>Messaging opens at launch.</h1><p class="lede">During pre-launch, Catalyst is focused on showcasing the product and collecting early-access registrations.</p><a class="btn join-cta" href="waitlist.html">Join the Waitlist</a></section>`;
    default:
      return `<section class="container section"><h1>Page not found</h1><p class="lede">That page doesn’t exist.</p><a class="btn join-cta" href="index.html">Return home</a></section>`;
  }
}

const legacyTitles = {
  'whats-next': "What’s Next",
  students: 'Planned: Student Opportunities',
  investors: 'Planned: Investor Discovery',
  'investor-dashboard': 'Planned: Investor Discovery',
  'student-dashboard': 'Planned: Student Opportunities',
  about: 'About CATALYST',
  'how-it-works': 'How It Works',
  'problem-statements': 'Discussions',
  learning: 'Planned: Learning',
  ecells: 'Planned: College Communities',
  incorporation: 'Planned: Startup Support',
  contact: 'Contact',
  messages: 'Messages'
};

if (!CatalystApp.pages[document.body.dataset.page]) {
  CatalystApp.boot({ render: legacyContent, bind: () => {}, titles: legacyTitles });
} else {
  CatalystApp.boot();
}
