/*
 * CATALYST homepage: original WebGL particle story hero + Jump bar ONLY.
 * Everything below the jump bar now lives on its own dedicated page:
 *   Discover       -> startups.html
 *   Discussions    -> problem-statements.html
 *   Fish Tank      -> fish-tank.html
 *   How it works   -> how-it-works.html
 *   What's next    -> whats-next.html
 *   Join waitlist  -> waitlist.html
 */
(function () {
  'use strict';
  const App = window.CatalystApp, Story = window.CatalystStory;
  const kw = (t) => `<strong class="kw">${t}</strong>`;

  const PAGES = [
    ['startups.html', 'Discover'],
    ['problem-statements.html', 'Discussions'],
    ['fish-tank.html', 'Fish Tank'],
    ['how-it-works.html', 'How it works'],
    ['whats-next.html', "What’s next"],
    ['waitlist.html', 'Join waitlist']
  ];

  function jumpBar() {
    return `<nav class="jump" aria-label="Explore Catalyst pages"><div class="container jump-inner"><span class="jump-label">Explore</span><ul>${PAGES.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul></div></nav>`;
  }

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
          <div class="hero-actions"><a class="btn btn-lg btn-join" href="waitlist.html">Join the Waitlist</a><a class="btn btn-lg secondary" href="startups.html">Explore Catalyst</a></div>
        </div></div></section>
        ${chapter('problem', 'right', 'Building something shouldn’t mean building alone.', 'Finding the right co-founder is hard. Valuable ideas stay scattered across disconnected communities. Connections rarely turn into real startup collaborations.', 'startups.html', 'Discover founders & startups →')}
        ${chapter('lift', 'left', 'Problems bring people together.', 'Post real challenges, exchange knowledge, upvote useful answers, and turn someone who helped solve your problem into a collaborator or co-founder.', 'problem-statements.html', 'Open Discussions →')}
        <section class="chapter chapter--finale" aria-labelledby="finale-h"><div class="container"><div class="chapter-copy">
          <svg class="finale-mark" viewBox="150 110 220 160" aria-hidden="true"><path d="${Story.MARK_PATH}" fill="currentColor"/></svg>
          <h2 id="finale-h">Don’t just network. Build something together.</h2>
          <p class="tagline">DISCOVER • DISCUSS • FISH TANK • BUILD</p>
          <a class="btn btn-lg btn-join" href="waitlist.html">Join the Waitlist</a>
        </div></div></section>
      </div>
    </div>`;
  }

  // Homepage ends cleanly right at the jump bar.
  App.homeHtml = () => `<div class="home">${story()}${jumpBar()}</div>`;

  App.pages.home = {
    title: 'Great ideas need the right people.', access: 'public', instant: true,
    render: async () => App.homeHtml(),
    bind: () => {
      Story.mount(document.querySelector('.story'));
    }
  };
})();
