'use strict';

const DATA = window.SITE_DATA;
if (!DATA || !Array.isArray(DATA.articles)) {
  throw new Error('Missing SITE_DATA. Run "node scripts/build.mjs" to generate data/site-data.js.');
}

const ARTICLES = DATA.articles;
const BY_ID = new Map(ARTICLES.map((a) => [a.id, a]));
const $ = (s) => document.querySelector(s);

const icons = {
  home: '<path d="m3 10 9-7 9 7v10H4V10"/><path d="M9 20v-7h6v7"/>',
  book: '<path d="M12 5v15M12 5C9 2 4 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1Z"/>',
  users: '<circle cx="9" cy="7" r="3"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M17 4a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 4v3"/>',
  flag: '<path d="M5 22V3m0 0c5-4 9 4 15 0v11c-6 4-10-4-15 0"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  history: '<path d="M3 11a9 9 0 1 1 2 7M3 3v8h8M12 7v6l4 2"/>',
  group: '<path d="m12 2 9 5-9 5-9-5 9-5Zm-9 10 9 5 9-5M3 17l9 5 9-5"/>',
  spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
  resume: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4V8"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  bookmark: '<path d="M6 3h12v19l-6-4-6 4V3Z"/>',
  moon: '<path d="M21 13A9 9 0 0 1 11 3 9 9 0 1 0 21 13Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-11v1"/>',
};

const ico = (n, c = '') =>
  `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${icons[n] || icons.book}</svg>`;

const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c]);

const cats = [
  { id: 'characters', kind: 'character', name: 'Characters', icon: 'users', desc: 'Biographies, relationships and personal histories.' },
  { id: 'nations', kind: 'nation', name: 'Nations', icon: 'flag', desc: 'Governments, peoples and national histories.' },
  { id: 'places', kind: 'place', name: 'Places', icon: 'pin', desc: 'Cities, homes, hives and other realms.' },
  { id: 'history', kind: 'event', name: 'History', icon: 'history', desc: 'Major storylines, conflicts and a timeline.' },
  { id: 'organizations', kind: 'institution', name: 'Organizations', icon: 'group', desc: 'Institutions, companies and military groups.' },
  { id: 'world', kind: 'lore', name: 'World lore', icon: 'spark', desc: 'Species, magic and the rules of the setting.' },
];

const kindLabels = {
  character: 'Character',
  nation: 'Nation',
  place: 'Place',
  event: 'History',
  institution: 'Organization',
  lore: 'World lore',
  continuity: 'Continuity',
  guide: 'Guide',
};

const catFor = (a) =>
  cats.find((c) => c.kind === a.kind) || {
    id: a.kind === 'continuity' ? 'history' : 'home',
    name: a.kind === 'continuity' ? 'History' : 'Getting started',
    icon: 'book',
  };

const titleLink = (id) =>
  BY_ID.has(id) ? `<a href="#/article/${esc(id)}">${esc(BY_ID.get(id).title)}</a>` : '';

const nationOf = (a) => (a?.nation && BY_ID.has(a.nation) ? BY_ID.get(a.nation) : null);

const placesInNation = (nationId) =>
  ARTICLES.filter((a) => a.kind === 'place' && a.nation === nationId).sort((a, b) =>
    a.title.localeCompare(b.title)
  );

function rich(s) {
  return esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, id, label) =>
      BY_ID.has(id)
        ? `<a href="#/article/${esc(id)}">${label || esc(BY_ID.get(id).title)}</a>`
        : label || id
    );
}

const IMAGE_LINE_RE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/;

function prose(s) {
  return String(s)
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((p) => {
      const trimmed = p.trim();
      const imgMatch = trimmed.match(IMAGE_LINE_RE);
      if (imgMatch) {
        const [, alt, src, caption] = imgMatch;
        return `<figure class="article-figure"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">${caption ? `<figcaption>${rich(caption)}</figcaption>` : ''}</figure>`;
      }
      return `<p>${rich(trimmed).replace(/\n/g, '<br>')}</p>`;
    })
    .join('');
}

function clean(s) {
  return String(s || '')
    .replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1$2')
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, id, l) => l || (BY_ID.get(id) || {}).title || id);
}

function renderArticleImage(a, cls) {
  if (!a.image) return '';
  return `<figure class="${cls}"><img src="${esc(a.image)}" alt="${esc(a.imageAlt || a.title)}" loading="lazy">${a.imageCaption ? `<figcaption>${rich(a.imageCaption)}</figcaption>` : ''}</figure>`;
}

const storage = {
  get(k, def) {
    try {
      const x = localStorage.getItem('season1.reference.' + k);
      return x ? JSON.parse(x) : def;
    } catch {
      return def;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('season1.reference.' + k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  },
};

let bookmarks = new Set(storage.get('bookmarks', []).filter((id) => BY_ID.has(id)));
let recent = storage.get('recent', []).filter((id) => BY_ID.has(id));
let theme = storage.get('theme', 'day');

function setTheme(t) {
  theme = t === 'night' ? 'night' : 'day';
  document.documentElement.dataset.theme = theme;
  storage.set('theme', theme);
  $('#themeToggle').innerHTML = ico(theme === 'night' ? 'sun' : 'moon');
  $('#themeToggle').setAttribute('aria-label', theme === 'night' ? 'Switch to light theme' : 'Switch to dark theme');
}

setTheme(theme);
$('#themeToggle').addEventListener('click', () => setTheme(theme === 'night' ? 'day' : 'night'));
document.querySelectorAll('.search-icon').forEach((el) => (el.innerHTML = ico('search')));
$('#menuToggle').innerHTML = ico('menu');

function navItem(href, label, icon, active) {
  return `<a class="nav-item ${active ? 'active' : ''}" href="${href}" ${active ? 'aria-current="page"' : ''}>${ico(icon)}<span>${label}</span></a>`;
}

function nav(active) {
  $('#sidebar').innerHTML = `
    <nav aria-label="Start reading">
      <div class="nav-group-label">Start reading</div>
      ${navItem('#/home', 'Home', 'home', active === 'home')}
      ${navItem('#/article/getting-started', 'Getting started', 'book', active === 'getting-started')}
      ${navItem('#/resume', 'Where we left off', 'resume', active === 'resume')}
    </nav>
    <nav aria-label="Reference sections">
      <div class="nav-group-label">Reference</div>
      ${cats.map((c) => navItem('#/' + c.id, c.name, c.icon, active === c.id)).join('')}
    </nav>
    <div class="sidebar-bottom">
      ${navItem('#/saved', 'Saved reading', 'bookmark', active === 'saved')}
      ${navItem('#/article/editorial-notes', 'About this edition', 'info', active === 'editorial-notes')}
      <p class="sidebar-note">Private roleplay reference.<br>Lore and stories, not chat logs.</p>
    </div>`;
}

const footer = () =>
  `<footer class="site-footer"><span>Season 1 · Roleplay reference</span><a href="#/article/editorial-notes">Sources & edition notes</a></footer>`;

function home() {
  nav('home');
  document.title = 'Season 1 · Roleplay reference';
  const featured = (DATA.featured || []).filter((id) => BY_ID.has(id));
  const featuredHtml = featured.length
    ? `<div class="section-line"><h2>Character stories</h2><a class="text-link" href="#/characters">All characters ${ico('arrow')}</a></div>
       <div class="people-strip">${featured
         .map((id) => {
           const a = BY_ID.get(id);
           const initials = a.title
             .replace(/^Queen /, '')
             .split(' ')
             .map((x) => x[0])
             .slice(0, 2)
             .join('');
           const avatar = a.image
             ? `<span class="monogram has-image"><img class="monogram-img" src="${esc(a.image)}" alt="" loading="lazy"><span class="monogram-fallback">${esc(initials)}</span></span>`
             : `<span class="monogram">${esc(initials)}</span>`;
           return `<a class="person-link" href="#/article/${esc(id)}">${avatar}<span>${esc(a.title)}<small>${esc((a.facts[0] || ['', 'Character biography'])[1])}</small></span></a>`;
         })
         .join('')}</div>`
    : '';

  return `
    <div class="home-heading"><h1>Season 1</h1><span class="small-label">Reference & story guide</span></div>
    <section class="welcome" aria-label="Start reading">
      <div class="welcome-text">
        <div class="eyebrow">Welcome to the world</div>
        <h2>Everyday life &amp; quiet intrigue across a shared world</h2>
        <p>Explore Equestria, Providence, the Changeling Junta, the River Federation, and the people who live in them—from neighborhood homes and flight academies to royal courts and international diplomacy.</p>
      </div>
      <div class="entry-paths">
        <a class="entry-path" href="#/article/getting-started">${ico('book')}<div><strong>New here or coming from Season 2?</strong><span>Get the lay of the land in Getting started</span></div>${ico('arrow')}</a>
        <a class="entry-path" href="#/resume">${ico('resume')}<div><strong>Checking past threads?</strong><span>See where Season 1 scenes left off</span></div>${ico('arrow')}</a>
      </div>
    </section>
    <button class="home-search" data-search>${ico('search')}<span>Search characters, nations, places and stories</span><span class="search-hint">All reference articles</span></button>
    <div class="section-line"><h2>Browse the reference</h2></div>
    <div class="category-grid">${cats
      .map(
        (c) =>
          `<a class="category-tile" href="#/${c.id}"><div class="category-icon">${ico(c.icon)}</div><h3>${c.name}</h3><p>${c.desc}</p><div class="category-foot"><span>Browse ${c.name.toLowerCase()}</span>${ico('arrow')}</div></a>`
      )
      .join('')}</div>
    ${featuredHtml}
    <div class="home-bottom">
      <section class="note-panel">
        <h3>The wider history</h3>
        <p>From Equestria’s rebuild after the Pathogen crisis to the Changeling Civil War and modern diplomacy.</p>
        <a class="text-link" href="#/timeline">Open the timeline ${ico('arrow')}</a>
      </section>
      <section class="note-panel">
        <h3>${recent.length ? 'Recently read' : 'About the reference'}</h3>
        ${
          recent.length
            ? `<div class="recent">${recent.slice(0, 4).map(titleLink).join(' · ')}</div>`
            : `<p>Some central histories are expanded; shorter character backgrounds and secondary stories are still being developed.</p><a class="text-link" href="#/article/editorial-notes">Read the edition notes ${ico('arrow')}</a>`
        }
      </section>
    </div>
    ${footer()}`;
}

function card(a) {
  const nation = a.kind === 'place' ? nationOf(a) : null;
  const label =
    a.coverage === 'background'
      ? 'Character background'
      : a.kind === 'place'
        ? nation
          ? `${esc(nation.title)} · Place`
          : 'Other · Place'
        : kindLabels[a.kind] || 'Article';
  const cardMedia =
    a.kind === 'nation' && a.image
      ? `<img class="card-flag" src="${esc(a.image)}" alt="" loading="lazy">`
      : a.kind === 'character' && a.image
        ? `<img class="card-avatar" src="${esc(a.image)}" alt="" loading="lazy">`
        : '';
  return `<a class="article-card" href="#/article/${esc(a.id)}"><div class="card-top"><div class="kind-label">${label}</div>${cardMedia}</div><h2>${esc(a.title)}</h2><p>${esc(clean(a.summary))}</p><div class="card-bottom"><span>${a.coverage === 'background' ? 'Read background' : 'Read article'}</span>${ico('arrow')}</div></a>`;
}

let directoryItems = [];
let currentDirectoryCat = '';

function directory(catId) {
  const c = cats.find((x) => x.id === catId);
  if (!c) return notFound();
  nav(catId);
  document.title = c.name + ' · Season 1';
  currentDirectoryCat = catId;
  directoryItems = ARTICLES.filter((a) => a.kind === c.kind);
  const intro =
    catId === 'characters'
      ? 'Find someone by name, or browse their background, relationships and story.'
      : catId === 'places'
        ? 'Cities, homes, hives and other realms, organized by nation.'
        : c.desc;

  let nationFilterHtml = '';
  if (catId === 'places') {
    const nationIds = [...new Set(directoryItems.map((a) => a.nation).filter((id) => id && BY_ID.has(id)))].sort(
      (a, b) => BY_ID.get(a).title.localeCompare(BY_ID.get(b).title)
    );
    const hasOther = directoryItems.some((a) => !nationOf(a));
    nationFilterHtml = `<select class="filter-select" id="nationFilter" aria-label="Filter by nation">
      <option value="all">All nations</option>
      ${nationIds.map((id) => `<option value="${esc(id)}">${esc(BY_ID.get(id).title)}</option>`).join('')}
      ${hasOther ? '<option value="other">Other &amp; supernatural</option>' : ''}
    </select>`;
  }

  return `
    <header class="page-top">
      <div class="eyebrow">Reference</div>
      <h1>${c.name}</h1>
      <p class="lede">${intro}</p>
    </header>
    ${catId === 'history' ? historyTabs('history') : ''}
    <div class="toolbar">
      <label class="filter-box">${ico('search')}<input id="directoryFilter" type="search" placeholder="Find ${c.name.toLowerCase()}…" aria-label="Filter ${c.name.toLowerCase()}"></label>
      ${
        catId === 'characters'
          ? '<select class="filter-select" id="coverageFilter" aria-label="Profile type"><option value="all">All profiles</option><option value="story">Story articles</option><option value="background">Original backgrounds</option></select>'
          : ''
      }
      ${nationFilterHtml}
      <select class="filter-select" id="sortSelect" aria-label="Sort articles">
        <option value="az">Name: A–Z</option>
        <option value="developed">Longer articles first</option>
      </select>
    </div>
    <div class="result-count" id="directoryCount" aria-live="polite"></div>
    <div class="${catId === 'places' ? 'places-directory' : 'entry-grid'}" id="directoryGrid"></div>
    ${footer()}`;
}

function updateDirectory() {
  const q = ($('#directoryFilter')?.value || '').toLocaleLowerCase().trim();
  const filter = $('#coverageFilter')?.value || 'all';
  const nationFilter = $('#nationFilter')?.value || 'all';
  const items = directoryItems.filter((a) => {
    const nation = nationOf(a);
    const searchText = [a.title, a.summary, ...(a.aliases || []), nation ? nation.title : ''].join(' ').toLocaleLowerCase();
    const matchesQuery = !q || searchText.includes(q);
    const matchesCoverage =
      filter === 'all' || (filter === 'background' ? a.coverage === 'background' : a.coverage !== 'background');
    const matchesNation =
      nationFilter === 'all' || (nationFilter === 'other' ? !nation : a.nation === nationFilter);
    return matchesQuery && matchesCoverage && matchesNation;
  });

  items.sort(
    $('#sortSelect')?.value === 'developed'
      ? (a, b) => b.wordCount - a.wordCount
      : (a, b) => a.title.replace(/^Queen /, '').localeCompare(b.title.replace(/^Queen /, ''))
  );
  $('#directoryCount').textContent = items.length + ' ' + (items.length === 1 ? 'entry' : 'entries');

  if (!items.length) {
    $('#directoryGrid').innerHTML =
      '<div class="empty-state"><h2>No matching entries</h2><p>Try a shorter name, another spelling, or search all articles.</p></div>';
    return;
  }

  if (currentDirectoryCat === 'places') {
    const groups = new Map();
    for (const a of items) {
      const n = nationOf(a);
      const key = n ? n.id : '__other__';
      if (!groups.has(key)) groups.set(key, { nation: n, items: [] });
      groups.get(key).items.push(a);
    }
    const sortedGroups = [...groups.values()].sort((a, b) => {
      if (!a.nation) return 1;
      if (!b.nation) return -1;
      return a.nation.title.localeCompare(b.nation.title);
    });
    $('#directoryGrid').innerHTML = sortedGroups
      .map(
        (g) => `
          <section class="nation-group">
            <div class="section-line nation-group-head">
              <h2>${g.nation ? esc(g.nation.title) : 'Other &amp; supernatural'} <span class="group-count">${g.items.length}</span></h2>
              ${g.nation ? `<a class="text-link" href="#/article/${esc(g.nation.id)}">Read nation ${ico('arrow')}</a>` : ''}
            </div>
            <div class="entry-grid">${g.items.map(card).join('')}</div>
          </section>`
      )
      .join('');
    return;
  }

  $('#directoryGrid').innerHTML = items.map(card).join('');
}

function historyTabs(current) {
  return `<nav class="subtabs" aria-label="History views"><a href="#/history" class="${current === 'history' ? 'selected' : ''}">Storylines & events</a><a href="#/timeline" class="${current === 'timeline' ? 'selected' : ''}">Timeline</a><a href="#/continuity" class="${current === 'continuity' ? 'selected' : ''}">Continuity notes</a></nav>`;
}

function renderFacts(a) {
  return `<dl class="facts">${(a.facts || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
}

function toc(a) {
  return `<nav class="toc" aria-label="On this page">${a.sections
    .map((s, i) => `<button data-scroll="section-${i}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(s[0])}</button>`)
    .join('')}</nav>`;
}

function article(id) {
  const a = BY_ID.get(id);
  if (!a) return notFound();
  const cat = catFor(a);
  nav(['getting-started', 'editorial-notes'].includes(id) ? id : cat.id);
  document.title = a.title + ' · Season 1';
  recent = [id, ...recent.filter((x) => x !== id)].slice(0, 8);
  storage.set('recent', recent);

  const sourceList = a.sources?.length
    ? a.sources
        .map((s) => `<li>${esc(s.channel)}<small>${esc(s.date)} · Message ${esc(s.message)}</small></li>`)
        .join('')
    : (a.channels || []).map((ch) => `<li>${esc(ch)}</li>`).join('');

  const validRelated = (a.related || []).filter((rid) => BY_ID.has(rid));
  const placeNation = a.kind === 'place' ? nationOf(a) : null;
  const nationPlaces = a.kind === 'nation' ? placesInNation(a.id) : [];

  return `
    <div class="breadcrumbs"><a href="#/home">Home</a>${ico('chevron')}<a href="#/${cat.id}">${esc(cat.name)}</a>${placeNation ? `${ico('chevron')}<a href="#/article/${esc(placeNation.id)}">${esc(placeNation.title)}</a>` : ''}${ico('chevron')}<span>${esc(a.title)}</span></div>
    <header class="article-heading">
      <div class="eyebrow">${placeNation ? `${esc(placeNation.title)} · ` : ''}${kindLabels[a.kind] || 'Article'}${a.coverage === 'background' ? ' · Original background' : ''}</div>
      <h1>${esc(a.title)}</h1>
      <p class="lede">${esc(clean(a.summary))}</p>
      <div class="article-actions">
        <button class="bookmark" data-bookmark="${esc(id)}" aria-pressed="${bookmarks.has(id)}">${ico('bookmark')}<span>${bookmarks.has(id) ? 'Saved' : 'Save for later'}</span></button>
      </div>
    </header>
    ${renderArticleImage(a, 'mobile-article-media')}
    <details class="mobile-contents">
      <summary>On this page & quick facts</summary>
      ${a.facts?.length ? renderFacts(a) : ''}
      ${toc(a)}
    </details>
    <div class="article-layout">
      <article class="article-body" aria-label="${esc(a.title)}">
        ${a.coverage === 'background' ? '<div class="coverage-intro">This entry preserves the original submitted character background. A full account of later roleplay has not yet been reconstructed here.</div>' : ''}
        ${a.sections.map((s, i) => `<section aria-labelledby="section-${i}"><h2 id="section-${i}">${esc(s[0])}</h2>${prose(s[1])}</section>`).join('')}
        ${a.last ? `<aside class="cutoff"><h3>Where the story left off</h3><span class="date">${esc(a.last[0])}</span>${prose(a.last[1])}</aside>` : ''}
        ${
          nationPlaces.length
            ? `<h3 class="related-heading">Places in ${esc(a.title)}</h3><div class="related-links">${nationPlaces.map((p) => titleLink(p.id)).join('')}</div>`
            : ''
        }
        ${
          sourceList
            ? `<details class="source-notes"><summary>Source notes</summary><p>References to the separate Season 1 archive. Dates identify the recorded messages, not necessarily the in-world calendar.</p><ul>${sourceList}</ul>${a.sources?.length ? '' : '<p>Channel-level references recovered from the earlier reference edition; individual claims have not all been rechecked.</p>'}</details>`
            : ''
        }
        ${validRelated.length ? `<h3 class="related-heading">Connected reading</h3><div class="related-links">${validRelated.map(titleLink).join('')}</div>` : ''}
      </article>
      <aside class="article-aside" aria-label="Article navigation">
        ${renderArticleImage(a, 'aside-box aside-media')}
        ${a.facts?.length ? `<div class="aside-box"><div class="aside-label">At a glance</div>${renderFacts(a)}</div>` : ''}
        <div class="aside-box"><div class="aside-label">On this page</div>${toc(a)}</div>
        ${nationPlaces.length ? `<div class="aside-box"><div class="aside-label">Places</div><div class="aside-related">${nationPlaces.map((p) => titleLink(p.id)).join('')}</div></div>` : ''}
        ${validRelated.length ? `<div class="aside-box"><div class="aside-label">Related entries</div><div class="aside-related">${validRelated.slice(0, 6).map(titleLink).join('')}</div></div>` : ''}
      </aside>
    </div>
    ${footer()}`;
}

function timeline() {
  nav('history');
  document.title = 'Timeline · Season 1';
  return `
    <header class="page-top">
      <div class="eyebrow">Season 1 history</div>
      <h1>Timeline</h1>
      <p class="lede">A route through the major recorded developments, with links to the people and events involved.</p>
    </header>
    ${historyTabs('timeline')}
    <div class="notice">These are archive publication dates, not a unified in-world calendar. The foundational story is covered separately in <a class="text-link" href="#/article/pathogen-crisis">the Pathogen crisis</a>.</div>
    <div class="timeline">${(DATA.timeline || [])
      .map(
        (t) =>
          `<div class="timeline-item"><div class="timeline-date">${esc(t.date)}</div><div class="timeline-content"><h2>${BY_ID.has(t.article) ? `<a href="#/article/${esc(t.article)}">${esc(t.title)}</a>` : esc(t.title)}</h2><p>${esc(t.summary)}</p>${BY_ID.has(t.article) ? `<a class="text-link" href="#/article/${esc(t.article)}">Read the history ${ico('arrow')}</a>` : ''}</div></div>`
      )
      .join('')}</div>
    ${footer()}`;
}

function continuity() {
  nav('history');
  document.title = 'Continuity notes · Season 1';
  return `
    <header class="page-top">
      <div class="eyebrow">Season 1 history</div>
      <h1>Continuity notes</h1>
      <p class="lede">Different drafts and explicit rollbacks, kept separate from settled story events.</p>
    </header>
    ${historyTabs('continuity')}
    <div class="entry-grid">${ARTICLES.filter((a) => a.kind === 'continuity').map(card).join('')}</div>
    ${footer()}`;
}

function resume() {
  nav('resume');
  document.title = 'Where we left off · Season 1';
  return `
    <header class="page-top">
      <div class="eyebrow">Returning to play</div>
      <h1>Where we left off</h1>
      <p class="lede">The surviving late-scene positions and unresolved storylines. Read the linked biographies for what led to them.</p>
    </header>
    <div class="notice">These scenes end at different times. A missing continuation is not an ending, and a proposed event is not treated as completed.</div>
    <div class="resume-list">${(DATA.where || [])
      .map(
        (w) =>
          `<section class="resume-card"><div class="eyebrow">${esc(w.date)} · recorded scene</div><h2>${esc(w.title)}</h2><p>${esc(w.text)}</p><div class="related-links">${(w.links || []).filter((id) => BY_ID.has(id)).map(titleLink).join('')}</div></section>`
      )
      .join('')}</div>
    <div class="section-line"><h2>New roleplay recaps</h2></div>
    <p class="lede">No continuation recaps have been added. New events belong here separately from the original Season 1 history.</p>
    ${footer()}`;
}

function saved() {
  nav('saved');
  document.title = 'Saved reading · Season 1';
  return `
    <header class="page-top">
      <div class="eyebrow">Your reading</div>
      <h1>Saved articles</h1>
      <p class="lede">Bookmarks are saved in this browser when local storage is available.</p>
    </header>
    <div class="entry-grid">${
      bookmarks.size
        ? [...bookmarks].map((id) => card(BY_ID.get(id))).join('')
        : '<div class="empty-state"><h2>Nothing saved yet</h2><p>Use “Save for later” on an article to keep it here.</p></div>'
    }</div>
    ${footer()}`;
}

function notFound() {
  nav('home');
  document.title = 'Article not found · Season 1';
  return `
    <header class="page-top">
      <div class="eyebrow">Reference</div>
      <h1>That page isn’t here.</h1>
      <p class="lede">The address may refer to another edition. Search for the name or return to a directory.</p>
    </header>
    <button class="home-search" data-search>${ico('search')}Search all articles</button>
    <a class="text-link" href="#/home">Return home ${ico('arrow')}</a>
    ${footer()}`;
}

let firstRender = true;

function route() {
  const raw = location.hash.replace(/^#\/?/, '') || 'home';
  const [type, id] = raw.split('/');
  closeNav();
  if ($('#searchDialog').open) $('#searchDialog').close();

  let html;
  if (type === 'home') html = home();
  else if (type === 'article') html = article(decodeURIComponent(id || ''));
  else if (type === 'timeline') html = timeline();
  else if (type === 'continuity') html = continuity();
  else if (type === 'resume') html = resume();
  else if (type === 'saved') html = saved();
  else html = directory(type);

  $('#main').innerHTML = html;
  $('#main').querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.classList.contains('monogram-img')) {
        img.closest('.monogram')?.classList.remove('has-image');
        img.remove();
      } else if (img.classList.contains('card-flag') || img.classList.contains('card-avatar')) {
        img.remove();
      } else {
        img.closest('figure')?.remove();
      }
    });
  });
  if ($('#directoryFilter')) {
    updateDirectory();
    $('#directoryFilter').addEventListener('input', updateDirectory);
    $('#sortSelect').addEventListener('change', updateDirectory);
    $('#coverageFilter')?.addEventListener('change', updateDirectory);
    $('#nationFilter')?.addEventListener('change', updateDirectory);
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
  if (!firstRender) $('#main').focus({ preventScroll: true });
  firstRender = false;
}

window.addEventListener('hashchange', route);

function closeNav() {
  $('#main').inert = false;
  document.body.classList.remove('nav-open');
  $('#menuToggle').setAttribute('aria-expanded', 'false');
  $('#menuToggle').setAttribute('aria-label', 'Open navigation');
}

$('#menuToggle').addEventListener('click', () => {
  const on = !document.body.classList.contains('nav-open');
  document.body.classList.toggle('nav-open', on);
  $('#main').inert = on;
  $('#menuToggle').setAttribute('aria-expanded', String(on));
  $('#menuToggle').setAttribute('aria-label', on ? 'Close navigation' : 'Open navigation');
});
$('#scrim').addEventListener('click', closeNav);

let toastTimer;
function toast(text) {
  $('#toast').textContent = text;
  $('#toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 2200);
}

function toggleBookmark(id) {
  if (bookmarks.has(id)) bookmarks.delete(id);
  else bookmarks.add(id);
  const persistent = storage.set('bookmarks', [...bookmarks]);
  document.querySelectorAll('[data-bookmark]').forEach((b) => {
    const on = bookmarks.has(b.dataset.bookmark);
    b.setAttribute('aria-pressed', String(on));
    b.querySelector('span').textContent = on ? 'Saved' : 'Save for later';
  });
  toast(
    bookmarks.has(id)
      ? persistent
        ? 'Article saved'
        : 'Saved for this visit; browser storage is blocked'
      : 'Bookmark removed'
  );
}

const normalize = (s) =>
  s
    .toLocaleLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const searchIndex = ARTICLES.map((a) => ({
  a,
  title: normalize(a.title),
  aliases: normalize((a.aliases || []).join(' ')),
  summary: normalize(a.summary),
  body: normalize(clean(a.sections.map((s) => s.join(' ')).join(' '))),
}));

function highlight(s, q) {
  if (!q) return esc(s);
  const low = normalize(s);
  const nq = normalize(q);
  const at = low.indexOf(nq);
  if (at < 0) return esc(s);
  return esc(s.slice(0, at)) + '<mark>' + esc(s.slice(at, at + q.length)) + '</mark>' + esc(s.slice(at + q.length));
}

function search(q) {
  const terms = normalize(q.trim()).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return searchIndex
    .map((x) => {
      let score = 0;
      for (const t of terms) {
        if (x.title === t) score += 120;
        else if (x.title.includes(t)) score += 40;
        else if (x.aliases.includes(t)) score += 30;
        else if (x.summary.includes(t)) score += 15;
        else if (x.body.includes(t)) score += 4;
        else return null;
      }
      return { a: x.a, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || b.a.wordCount - a.a.wordCount)
    .map((x) => x.a);
}

function updateSearch() {
  const q = $('#searchInput').value.trim();
  if (!q) {
    const defaults = (DATA.defaultSearch || []).filter((id) => BY_ID.has(id));
    $('#searchResults').innerHTML =
      '<p class="search-help">Search names, aliases, relationships or events. Try “Midnight”, “reformists” or “Arcanite”.</p>' +
      defaults.map((id) => result(BY_ID.get(id), '')).join('');
    return;
  }
  const results = search(q);
  $('#searchResults').innerHTML =
    `<p class="search-help">${results.length} ${results.length === 1 ? 'result' : 'results'}${results.length > 35 ? ' · showing the first 35' : ''}</p>` +
    (results.length
      ? results.slice(0, 35).map((a) => result(a, q)).join('')
      : '<div class="empty-state"><h2>No matching article</h2><p>Try a shorter name or a different spelling.</p></div>');
}

function result(a, q) {
  let snippet = clean(a.summary);
  if (q && !normalize(snippet).includes(normalize(q)) && !normalize(a.title).includes(normalize(q))) {
    const body = clean(a.sections.map((s) => s[1]).join(' '));
    const at = normalize(body).indexOf(normalize(q));
    if (at >= 0) snippet = (at > 80 ? '…' : '') + body.slice(Math.max(0, at - 80), at + 150) + '…';
  }
  return `<a class="search-result" href="#/article/${esc(a.id)}"><span class="kind">${kindLabels[a.kind]}</span><strong>${highlight(a.title, q)}</strong><p>${highlight(snippet, q)}</p></a>`;
}

function openSearch() {
  closeNav();
  $('#searchInput').value = '';
  updateSearch();
  $('#searchDialog').showModal();
  $('#searchInput').focus();
}

$('#searchInput').addEventListener('input', updateSearch);
$('#closeSearch').addEventListener('click', () => $('#searchDialog').close());
$('#searchDialog').addEventListener('click', (e) => {
  if (e.target === $('#searchDialog')) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
      e.target.close();
    }
  }
});

document.addEventListener('click', (e) => {
  const searchButton = e.target.closest('[data-search]');
  if (searchButton) {
    openSearch();
    return;
  }
  const mark = e.target.closest('[data-bookmark]');
  if (mark) {
    toggleBookmark(mark.dataset.bookmark);
    return;
  }
  const jump = e.target.closest('[data-scroll]');
  if (jump) {
    document
      .getElementById(jump.dataset.scroll)
      ?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    return;
  }
  const resultLink = e.target.closest('.search-result');
  if (resultLink) {
    $('#searchDialog').close();
    if (resultLink.hash === location.hash) route();
  }
});

document.addEventListener('keydown', (e) => {
  const editable = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
  if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !editable)) {
    e.preventDefault();
    if (!$('#searchDialog').open) openSearch();
  }
  if (e.key === 'Escape') closeNav();
  if (e.key === 'ArrowDown' && document.activeElement === $('#searchInput')) {
    e.preventDefault();
    $('#searchResults a')?.focus();
  }
  if (e.key === 'Enter' && document.activeElement === $('#searchInput')) {
    const first = $('#searchResults a');
    if (first) first.click();
  }
});

route();

window.SEASON1_TEST = {
  articleCount: ARTICLES.length,
  search: (q) => search(q).map((a) => a.id),
  articleIds: ARTICLES.map((a) => a.id),
};
