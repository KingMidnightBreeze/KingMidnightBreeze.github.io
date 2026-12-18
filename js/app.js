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
  map: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z"/><path d="M9 4v13.5M15 6.5V20"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  crosshair: '<circle cx="12" cy="12" r="7"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16.5 9 5 9-5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>',
  cloud: '<path d="M6.5 18h11a4 4 0 0 0 .7-7.9A5.5 5.5 0 0 0 7.4 8.5 3.5 3.5 0 0 0 6.5 18Z"/>',
  play: '<path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  mute: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 6 6m0-6-6 6"/>',
  music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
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
      const lines = trimmed.split('\n');
      if (lines.every((l) => /^-\s+/.test(l.trim()))) {
        return `<ul class="article-list">${lines.map((l) => `<li>${rich(l.trim().replace(/^-\s+/, ''))}</li>`).join('')}</ul>`;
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

function renderAnthemBox(a, cls) {
  if (!a.anthem?.src) return '';
  const lyricsHtml = a.anthem.lyrics
    ? `<details class="anthem-lyrics"><summary>Lyrics (Verse I)</summary><blockquote>${esc(a.anthem.lyrics).replace(/\n/g, '<br>')}</blockquote></details>`
    : '';
  return `
    <div class="${cls}" data-anthem-player>
      <div class="aside-label anthem-head">${ico('music')}<span>National anthem</span></div>
      <div class="anthem-body">
        <div class="anthem-title">${esc(a.anthem.title || 'National Anthem')}</div>
        <div class="anthem-controls">
          <button type="button" class="anthem-play" data-anthem-toggle aria-label="Play national anthem">${ico('play')}</button>
          <div class="anthem-track-wrap">
            <input type="range" class="anthem-seek" data-anthem-seek min="0" max="1000" value="0" step="1" aria-label="Seek anthem">
            <div class="anthem-times"><span data-anthem-cur>0:00</span><span data-anthem-dur>--:--</span></div>
          </div>
          <button type="button" class="anthem-mute" data-anthem-mute aria-label="Mute">${ico('volume')}</button>
        </div>
        ${lyricsHtml}
        <audio preload="metadata" src="${esc(a.anthem.src)}"></audio>
      </div>
    </div>`;
}

let activeAudio = null;

function initAnthemPlayers() {
  const fmt = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  document.querySelectorAll('[data-anthem-player]').forEach((box) => {
    const audio = box.querySelector('audio');
    const toggleBtn = box.querySelector('[data-anthem-toggle]');
    const seek = box.querySelector('[data-anthem-seek]');
    const curEl = box.querySelector('[data-anthem-cur]');
    const durEl = box.querySelector('[data-anthem-dur]');
    const muteBtn = box.querySelector('[data-anthem-mute]');
    if (!audio || !toggleBtn || !seek) return;

    const syncProgress = () => {
      const dur = audio.duration || 0;
      const pct = dur > 0 ? Math.min(100, (audio.currentTime / dur) * 100) : 0;
      seek.value = String(Math.round(pct * 10));
      seek.style.setProperty('--pct', `${pct.toFixed(2)}%`);
      curEl.textContent = fmt(audio.currentTime);
      if (dur > 0) durEl.textContent = fmt(dur);
    };

    const syncPlayState = () => {
      const playing = !audio.paused && !audio.ended;
      toggleBtn.innerHTML = ico(playing ? 'pause' : 'play');
      toggleBtn.setAttribute('aria-label', playing ? 'Pause national anthem' : 'Play national anthem');
      box.classList.toggle('is-playing', playing);
    };

    audio.addEventListener('loadedmetadata', syncProgress);
    audio.addEventListener('timeupdate', syncProgress);
    audio.addEventListener('play', () => {
      if (activeAudio && activeAudio !== audio) activeAudio.pause();
      activeAudio = audio;
      syncPlayState();
    });
    audio.addEventListener('pause', syncPlayState);
    audio.addEventListener('ended', () => {
      syncPlayState();
      syncProgress();
    });

    toggleBtn.addEventListener('click', () => {
      if (audio.paused) audio.play().catch(() => toast('Could not start audio playback'));
      else audio.pause();
    });

    seek.addEventListener('input', () => {
      const dur = audio.duration || 0;
      if (dur > 0) {
        audio.currentTime = (Number(seek.value) / 1000) * dur;
        syncProgress();
      }
    });

    muteBtn?.addEventListener('click', () => {
      audio.muted = !audio.muted;
      muteBtn.innerHTML = ico(audio.muted ? 'mute' : 'volume');
      muteBtn.setAttribute('aria-label', audio.muted ? 'Unmute' : 'Mute');
    });
  });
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
      ${navItem('#/map', 'World map', 'map', active === 'map')}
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
    ${renderAnthemBox(a, 'aside-box mobile-anthem-box')}
    <details class="mobile-contents">
      <summary>On this page & quick facts</summary>
      ${a.facts?.length ? renderFacts(a) : ''}
      ${toc(a)}
    </details>
    <div class="article-layout">
      <article class="article-body" aria-label="${esc(a.title)}">
        ${a.coverage === 'background' ? '<div class="coverage-intro">This entry preserves the original submitted character background. A full account of later roleplay has not yet been reconstructed here.</div>' : ''}
        ${
          a.mapView && DATA.worldMap
            ? `<section class="article-map-card" aria-label="${esc(a.title)} map">
                 <div class="article-map-head">
                   <span>${ico('map')}<strong>${esc(a.title)} · Territory map</strong></span>
                   <a class="text-link" href="#/map">Open full world map ${ico('arrow')}</a>
                 </div>
                 <div class="world-map-stage article-map-stage" id="articleMapStage" tabindex="0">
                   <div class="world-map-canvas" id="articleMapCanvas"></div>
                   <svg class="world-map-svg" id="articleMapSvg" aria-hidden="true"></svg>
                   <img class="world-map-probe" id="articleMapImg" src="${esc(DATA.worldMap.image)}" alt="" hidden>
                   <div class="world-map-markers" id="articleMapMarkers"></div>
                   <div class="map-popup" id="articleMapPopup" hidden></div>
                   <div class="map-controls" role="group" aria-label="Map zoom controls">
                     <button type="button" id="articleMapZoomIn" aria-label="Zoom in" title="Zoom in">${ico('plus')}</button>
                     <span class="map-zoom-label" id="articleMapZoomLabel">100%</span>
                     <button type="button" id="articleMapZoomOut" aria-label="Zoom out" title="Zoom out">${ico('minus')}</button>
                     <button type="button" id="articleMapFitBtn" aria-label="Recenter on ${esc(a.title)}" title="Recenter">${ico('fit')}</button>
                   </div>
                 </div>
               </section>`
            : ''
        }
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
        ${renderAnthemBox(a, 'aside-box anthem-box')}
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

function worldMapPage() {
  nav('map');
  document.title = 'World map · Season 1';
  const wm = DATA.worldMap || { image: 'images/world-map.png', title: 'World Map', subtitle: '', maxZoom: 8, markers: [] };
  const markerCount = (wm.markers || []).length;
  return `
    <header class="page-top map-page-top">
      <div>
        <div class="eyebrow">Interactive atlas</div>
        <h1>${esc(wm.title || 'World Map')}</h1>
        <p class="lede">${esc(wm.subtitle || 'Drag to pan, scroll or pinch to zoom.')}</p>
      </div>
      <div class="map-top-actions">
        <button class="map-tool-btn" id="mapOverlayToggle" type="button" aria-pressed="true" title="Show or hide names and borders">${ico('layers')}<span>Labels &amp; borders</span></button>
        <button class="map-tool-btn" id="mapGlobeToggle" type="button" aria-pressed="false" title="Switch between flat map and 3D globe">${ico('globe')}<span>Globe view</span></button>
        <button class="map-tool-btn" id="mapResetBtn" type="button" title="Reset view">${ico('fit')}<span>Reset view</span></button>
      </div>
    </header>
    <section class="world-map-shell" id="worldMapShell" aria-label="Interactive world map">
      <div class="world-map-stage" id="worldMapStage" tabindex="0">
        <div class="world-map-canvas" id="worldMapCanvas"></div>
        <canvas class="world-map-globe" id="worldMapGlobe" hidden></canvas>
        <svg class="world-map-svg" id="worldMapSvg" aria-hidden="true"></svg>
        <img class="world-map-probe" id="worldMapImg" src="${esc(wm.image)}" alt="" hidden>
        <div class="world-map-markers" id="worldMapMarkers"></div>
        <div class="map-popup" id="mapPopup" hidden></div>
        <div class="map-controls" role="group" aria-label="Map zoom controls">
          <button type="button" id="mapZoomIn" aria-label="Zoom in" title="Zoom in">${ico('plus')}</button>
          <span class="map-zoom-label" id="mapZoomLabel">100%</span>
          <button type="button" id="mapZoomOut" aria-label="Zoom out" title="Zoom out">${ico('minus')}</button>
          <button type="button" id="mapFitBtn" aria-label="Fit map to view" title="Fit map to view">${ico('fit')}</button>
        </div>
        ${markerCount ? '' : '<div class="map-hint">Scroll or pinch to zoom · Drag to pan · Double-click to zoom in</div>'}
      </div>
    </section>
    ${footer()}`;
}

function initWorldMap() {
  const stage = $('#worldMapStage');
  const canvas = $('#worldMapCanvas');
  const globeCanvas = $('#worldMapGlobe');
  const svgEl = $('#worldMapSvg');
  const img = $('#worldMapImg');
  const markersEl = $('#worldMapMarkers');
  const popupEl = $('#mapPopup');
  const zoomLabel = $('#mapZoomLabel');
  const overlayBtn = $('#mapOverlayToggle');
  const globeBtn = $('#mapGlobeToggle');
  if (!stage || !canvas || !img) return;

  const wm = DATA.worldMap || {};
  const maxZoom = Math.max(2, Number(wm.maxZoom) || 8);
  const markers = Array.isArray(wm.markers) ? wm.markers : [];
  const borders = Array.isArray(wm.borders) ? wm.borders : [];

  let iw = 0;
  let ih = 0;
  let baseScale = 1;
  let zoom = 1;
  let tx = 0;
  let ty = 0;
  let tileCount = 0;
  let showOverlays = true;
  let globeMode = false;
  let cloudAnimId = 0;
  let cloudStartTime = performance.now();
  let globeRotY = 0;
  let globeRotX = 0.22;
  let globeZoom = 1;
  let glState = null;
  let activeMarkerId = null;

  const pointers = new Map();
  let dragStart = null;
  let moved = false;
  let pinchStart = null;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function initGlobeGL() {
    if (glState || !globeCanvas || !iw || !ih) return glState;
    const gl = globeCanvas.getContext('webgl', { antialias: true, alpha: false });
    if (!gl) return null;

    const vsSrc = `attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;
    const fsSrc = `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uTex;
      uniform sampler2D uNightTex;
      uniform sampler2D uHeightTex;
      uniform float uHasHeight;
      uniform float uHasNight;
      uniform float uClouds;
      uniform float uTime;
      uniform float uZoom;
      uniform vec3 uSunWorld;
      uniform vec2 uRes;
      uniform float uRadius;
      uniform float uRotY;
      uniform float uRotX;
      const float PI = 3.141592653589793;
      const float CLOUD_R = 1.028;
      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float hash31(vec3 p) {
        p = fract(p * vec3(443.897, 441.423, 437.195));
        p += dot(p, p.yzx + 19.19);
        return fract((p.x + p.y) * p.z);
      }
      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float n000 = hash31(i);
        float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
        float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
        float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
        float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
        float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
        float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
        float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
        float nx00 = mix(n000, n100, f.x);
        float nx10 = mix(n010, n110, f.x);
        float nx01 = mix(n001, n101, f.x);
        float nx11 = mix(n011, n111, f.x);
        return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
      }
      float cloudFbm(vec3 p) {
        float v = 0.0;
        float a = 0.50;
        for (int i = 0; i < 5; i++) {
          v += a * noise3(p);
          p = p * 2.12 + vec3(13.1, 7.7, 5.3);
          a *= 0.50;
        }
        return v;
      }
      float sampleCloud(vec3 dirWorld, float drift) {
        // Gentle differential jet-stream / trade-wind drift by latitude
        float latBand = dirWorld.y;
        float localDrift = drift * (1.0 + 0.35 * cos(latBand * 3.14159));
        float cd = cos(localDrift), sd = sin(localDrift);
        vec3 base = vec3(dirWorld.x * cd - dirWorld.z * sd, dirWorld.y, dirWorld.x * sd + dirWorld.z * cd);

        // Anisotropic stretch along longitude for sweeping weather fronts
        vec3 cp = vec3(base.x * 1.15, base.y * 1.85, base.z * 1.15);

        // Two-stage domain warp for realistic swirling cyclones and wispy filaments
        vec3 q = vec3(
          cloudFbm(cp * 1.85 + vec3(1.7, 9.2, 3.4)),
          cloudFbm(cp * 1.85 + vec3(8.3, 2.8, 5.1)),
          cloudFbm(cp * 1.85 + vec3(4.1, 6.5, 2.2))
        );
        vec3 r = vec3(
          cloudFbm(cp * 2.5 + 1.45 * q + vec3(5.2, 1.3, 7.8)),
          cloudFbm(cp * 2.5 + 1.45 * q + vec3(2.9, 6.1, 4.3)),
          cloudFbm(cp * 2.5 + 1.45 * q + vec3(7.4, 3.9, 1.6))
        );

        float mainField = cloudFbm(cp * 3.1 + 1.15 * r);
        float wispField = cloudFbm(cp * 6.4 + 0.75 * q);

        // Realistic latitude weather belts (equatorial ITCZ + mid-latitude storm tracks)
        float absY = abs(latBand);
        float stormBelt = 0.88 + 0.16 * exp(-pow((absY - 0.62) / 0.24, 2.0))
                               + 0.10 * exp(-pow(absY / 0.18, 2.0))
                               - 0.12 * exp(-pow((absY - 0.34) / 0.14, 2.0));
        float field = mainField * stormBelt;

        float denseFront = smoothstep(0.485, 0.725, field);
        float fineWisps = smoothstep(0.535, 0.795, wispField) * smoothstep(0.36, 0.56, field) * 0.48;
        return clamp(denseFront + fineWisps, 0.0, 1.0);
      }
      float mountainElev(float h) {
        return smoothstep(0.30, 0.96, h);
      }
      vec3 viewToWorld(vec3 v, float cx, float sx, float cy, float sy) {
        float x1 = v.x;
        float y1 = v.y * cx + v.z * sx;
        float z1 = -v.y * sx + v.z * cx;
        return vec3(x1 * cy - z1 * sy, y1, x1 * sy + z1 * cy);
      }
      vec3 worldToView(vec3 w, float cx, float sx, float cy, float sy) {
        vec3 n1 = vec3(w.x * cy + w.z * sy, w.y, -w.x * sy + w.z * cy);
        return vec3(n1.x, n1.y * cx - n1.z * sx, n1.y * sx + n1.z * cx);
      }
      vec3 starLayer(vec2 coord, float scale, float threshold) {
        vec2 gv = fract(coord / scale) - 0.5;
        vec2 id = floor(coord / scale);
        float n = hash21(id);
        if (n < threshold) return vec3(0.0);
        vec2 offs = vec2(hash21(id + 17.3), hash21(id + 91.7)) - 0.5;
        float d = length(gv - offs * 0.55);
        float b = smoothstep(0.16, 0.01, d) * (0.45 + 0.55 * fract(n * 37.1));
        vec3 tint = mix(vec3(0.84, 0.90, 1.0), vec3(1.0, 0.92, 0.78), fract(n * 19.7));
        return tint * b;
      }
      void main() {
        vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
        vec2 c = uRes * 0.5;
        vec2 p = vec2((px.x - c.x) / uRadius, (c.y - px.y) / uRadius);
        float r2 = dot(p, p);
        vec3 space = vec3(0.032, 0.068, 0.112);

        float cx = cos(uRotX), sx = sin(uRotX);
        float cy = cos(uRotY), sy = sin(uRotY);
        float nightMix = uHasNight * (1.0 - smoothstep(1.35, 2.2, uZoom));
        vec3 realSunView = normalize(worldToView(uSunWorld, cx, sx, cy, sy));
        vec3 flatSunView = normalize(vec3(-0.46, 0.36, 0.81));
        vec3 lightDir = normalize(mix(flatSunView, realSunView, nightMix));
        float cloudZoomFade = 1.0 - smoothstep(1.35, 2.45, uZoom);
        float drift = uTime * 0.0065;

        vec3 baseCol;
        if (r2 > 1.0) {
          float dist = sqrt(r2) - 1.0;
          float haloSun = clamp(dot(normalize(vec3(p, 0.15)), lightDir) * 0.55 + 0.45, 0.06, 1.0);
          float glow = exp(-dist * 13.5) * (0.12 + 0.42 * haloSun);
          vec3 haloCol = mix(vec3(0.09, 0.22, 0.46), vec3(0.38, 0.70, 1.0), haloSun);
          vec3 stars = starLayer(px, 28.0, 0.90) * 0.85 + starLayer(px + 13.7, 52.0, 0.92) * 1.1;
          stars *= smoothstep(0.02, 0.18, dist);
          baseCol = space + stars + haloCol * glow;
        } else {
          float z2 = sqrt(max(0.0, 1.0 - r2));
          vec3 nSphere = vec3(p.x, p.y, z2);
          vec3 pWorld = viewToWorld(nSphere, cx, sx, cy, sy);
          float x0 = pWorld.x, y0 = pWorld.y, z0 = pWorld.z;
          float lon = atan(x0, z0);
          float lat = asin(clamp(y0, -1.0, 1.0));
          vec2 uv = vec2(lon / (2.0 * PI) + 0.5, 0.5 - lat / PI);
          vec3 dayCol = texture2D(uTex, uv).rgb;
          vec3 nightCol = uHasNight > 0.5 ? texture2D(uNightTex, uv).rgb : dayCol;
          float pole = smoothstep(0.92, 0.998, abs(y0));
          if (pole > 0.001) {
            float spread = pole * 0.25;
            vec3 avgDay = dayCol;
            avgDay += texture2D(uTex, vec2(fract(uv.x + spread), uv.y)).rgb;
            avgDay += texture2D(uTex, vec2(fract(uv.x - spread), uv.y)).rgb;
            avgDay += texture2D(uTex, vec2(fract(uv.x + spread * 2.0), uv.y)).rgb;
            avgDay += texture2D(uTex, vec2(fract(uv.x - spread * 2.0), uv.y)).rgb;
            avgDay += texture2D(uTex, vec2(fract(uv.x + 0.5), uv.y)).rgb;
            avgDay /= 6.0;
            dayCol = mix(dayCol, avgDay, pole);
            float cap = smoothstep(0.982, 0.999, abs(y0));
            dayCol = mix(dayCol, y0 < 0.0 ? vec3(0.90, 0.93, 0.95) : avgDay, cap);
            if (uHasNight > 0.5) {
              vec3 avgNight = nightCol;
              avgNight += texture2D(uNightTex, vec2(fract(uv.x + spread), uv.y)).rgb;
              avgNight += texture2D(uNightTex, vec2(fract(uv.x - spread), uv.y)).rgb;
              avgNight += texture2D(uNightTex, vec2(fract(uv.x + spread * 2.0), uv.y)).rgb;
              avgNight += texture2D(uNightTex, vec2(fract(uv.x - spread * 2.0), uv.y)).rgb;
              avgNight += texture2D(uNightTex, vec2(fract(uv.x + 0.5), uv.y)).rgb;
              avgNight /= 6.0;
              nightCol = mix(nightCol, avgNight, pole);
              nightCol = mix(nightCol, y0 < 0.0 ? vec3(0.24, 0.30, 0.38) : avgNight, cap);
            }
          }

          vec3 nView = nSphere;
          float isWater = 0.0;
          if (uHasHeight > 0.5) {
            float du = 0.0012;
            float dv = 0.0018;
            float hC = texture2D(uHeightTex, uv).r;
            isWater = 1.0 - smoothstep(0.04, 0.14, hC);
            float hR = mountainElev(texture2D(uHeightTex, vec2(fract(uv.x + du), uv.y)).r);
            float hL = mountainElev(texture2D(uHeightTex, vec2(fract(uv.x - du), uv.y)).r);
            float hD = mountainElev(texture2D(uHeightTex, vec2(uv.x, clamp(uv.y + dv, 0.001, 0.999))).r);
            float hU = mountainElev(texture2D(uHeightTex, vec2(uv.x, clamp(uv.y - dv, 0.001, 0.999))).r);
            float polarAtten = 1.0 - smoothstep(0.88, 0.98, abs(y0));
            float bumpStrength = 4.2 * polarAtten;
            float dLon = (hR - hL) * bumpStrength;
            float dLat = (hU - hD) * bumpStrength;

            vec3 t0 = vec3(cos(lon), 0.0, -sin(lon));
            vec3 b0 = vec3(-sin(lat) * sin(lon), cos(lat), -sin(lat) * cos(lon));
            vec3 nWorld = normalize(pWorld - t0 * dLon - b0 * dLat);
            nView = normalize(worldToView(nWorld, cx, sx, cy, sy));
          }

          float sunDot = dot(nSphere, lightDir);
          float diff = clamp(dot(nView, lightDir), 0.0, 1.0);
          vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));
          float oceanSpec = pow(max(dot(nSphere, halfVec), 0.0), 36.0) * isWater * smoothstep(-0.04, 0.35, sunDot);

          vec3 zoomedDay = dayCol * (0.62 + 0.42 * diff) + vec3(0.95, 0.98, 1.0) * oceanSpec * 0.34;
          float dayFactor = smoothstep(-0.14, 0.18, sunDot);
          float twilight = exp(-pow((sunDot - 0.01) / 0.105, 2.0));
          vec3 terminatorDay = dayCol * (0.44 + 0.64 * diff) + vec3(0.95, 0.97, 1.0) * oceanSpec * 0.38;
          vec3 litNight = nightCol * (1.16 + 0.12 * smoothstep(-0.5, 0.05, sunDot));
          vec3 realCycle = mix(litNight, terminatorDay, dayFactor);
          realCycle += vec3(1.0, 0.45, 0.15) * twilight * 0.28 * (1.0 - 0.3 * isWater);
          baseCol = mix(zoomedDay, realCycle, nightMix);

          if (uClouds > 0.5 && cloudZoomFade > 0.005) {
            float bTerm = dot(nSphere, lightDir);
            float tHit = -bTerm + sqrt(max(0.0, bTerm * bTerm + (CLOUD_R * CLOUD_R - 1.0)));
            vec3 shadowPosView = nSphere + lightDir * tHit;
            vec3 shadowDirWorld = normalize(viewToWorld(shadowPosView, cx, sx, cy, sy));
            float sh = sampleCloud(shadowDirWorld, drift);
            float shadowDay = mix(1.0, dayFactor, nightMix);
            baseCol *= (1.0 - sh * 0.24 * cloudZoomFade * shadowDay);
          }

          float sunLimb = clamp(sunDot * 0.55 + 0.45, 0.05, 1.0);
          float fresnel = pow(1.0 - z2, 2.9);
          vec3 atmoCol = mix(vec3(0.08, 0.18, 0.38), vec3(0.38, 0.68, 1.0), sunLimb);
          baseCol += atmoCol * fresnel * (0.12 + 0.34 * sunLimb);
        }

        if (uClouds > 0.5 && cloudZoomFade > 0.005 && r2 <= CLOUD_R * CLOUD_R) {
          float zCloud = sqrt(max(0.0, CLOUD_R * CLOUD_R - r2));
          vec3 nCloud = vec3(p.x, p.y, zCloud) / CLOUD_R;
          vec3 cloudWorld = viewToWorld(nCloud, cx, sx, cy, sy);
          float cDensity = sampleCloud(cloudWorld, drift);
          if (cDensity > 0.005) {
            // Directional self-shadowing on cloud tops for billowy 3D thickness
            vec3 sunW = normalize(viewToWorld(lightDir, cx, sx, cy, sy));
            float cLitSample = sampleCloud(normalize(cloudWorld + sunW * 0.022), drift);
            float cloudSlope = clamp((cDensity - cLitSample) * 1.85, -0.35, 0.45);
            float selfLit = clamp(0.84 + cloudSlope * 0.42, 0.55, 1.08);

            float limbBoost = 1.0 + 0.34 * smoothstep(0.62, 1.0, length(p) / CLOUD_R);
            float edgeFade = smoothstep(CLOUD_R, CLOUD_R - 0.014, sqrt(r2));
            float cloudAlpha = clamp(cDensity * 0.62 * limbBoost, 0.0, 0.86) * cloudZoomFade * edgeFade;
            float cSun = dot(nCloud, lightDir);
            float cDay = smoothstep(-0.14, 0.18, cSun);
            float cTwil = exp(-pow((cSun - 0.01) / 0.105, 2.0));
            vec3 cLit = mix(vec3(0.76, 0.82, 0.90), vec3(0.99, 0.99, 1.0), selfLit) * (0.52 + 0.52 * clamp(cSun, 0.0, 1.0));
            vec3 cNight = mix(vec3(0.14, 0.20, 0.30), vec3(0.28, 0.36, 0.48), selfLit);
            vec3 cReal = mix(cNight, cLit, cDay) + vec3(1.0, 0.46, 0.18) * cTwil * 0.38;
            vec3 cCol = mix(cLit, cReal, nightMix);
            baseCol = mix(baseCol, cCol, cloudAlpha);
          }
        }

        gl_FragColor = vec4(baseCol, 1.0);
      }`;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0);

    gl.activeTexture(gl.TEXTURE1);
    const hTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, hTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.uniform1i(gl.getUniformLocation(prog, 'uHeightTex'), 1);

    gl.activeTexture(gl.TEXTURE2);
    const nTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, nTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.uniform1i(gl.getUniformLocation(prog, 'uNightTex'), 2);

    glState = {
      gl,
      uRes: gl.getUniformLocation(prog, 'uRes'),
      uRadius: gl.getUniformLocation(prog, 'uRadius'),
      uRotY: gl.getUniformLocation(prog, 'uRotY'),
      uRotX: gl.getUniformLocation(prog, 'uRotX'),
      uHasHeight: gl.getUniformLocation(prog, 'uHasHeight'),
      uHasNight: gl.getUniformLocation(prog, 'uHasNight'),
      uClouds: gl.getUniformLocation(prog, 'uClouds'),
      uTime: gl.getUniformLocation(prog, 'uTime'),
      uZoom: gl.getUniformLocation(prog, 'uZoom'),
      uSunWorld: gl.getUniformLocation(prog, 'uSunWorld'),
      hasHeight: 0,
      hasNight: 0,
    };

    if (wm.heightmap) {
      const hImg = new Image();
      hImg.onload = () => {
        if (!glState) return;
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, hTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hImg);
        glState.hasHeight = 1;
        if (globeMode) render();
      };
      hImg.src = wm.heightmap;
    }

    if (wm.nightImage) {
      const nImg = new Image();
      nImg.onload = () => {
        if (!glState) return;
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, nTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, nImg);
        glState.hasNight = 1;
        if (globeMode) render();
      };
      nImg.src = wm.nightImage + (wm.nightImage.includes('?') ? '&' : '?') + 'v=4';
    }

    return glState;
  }

  function globeMetrics() {
    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    const baseR = Math.min(vw, vh) * 0.43;
    return { vw, vh, cx: vw / 2, cy: vh / 2, R: baseR * globeZoom };
  }

  function projectGlobe(xp, yp, m) {
    const lon = (xp / 100 - 0.5) * Math.PI * 2;
    const lat = (0.5 - yp / 100) * Math.PI;
    const cl = Math.cos(lat);
    const x0 = cl * Math.sin(lon);
    const y0 = Math.sin(lat);
    const z0 = cl * Math.cos(lon);
    const cy = Math.cos(globeRotY), sy = Math.sin(globeRotY);
    const cx = Math.cos(globeRotX), sx = Math.sin(globeRotX);
    const x1 = x0 * cy + z0 * sy;
    const y1 = y0;
    const z1 = -x0 * sy + z0 * cy;
    const x2 = x1;
    const y2 = y1 * cx - z1 * sx;
    const z2 = y1 * sx + z1 * cx;
    return { x: m.cx + x2 * m.R, y: m.cy - y2 * m.R, z: z2 };
  }

  function realSunWorldDir() {
    const now = Date.now();
    const cycleMs = 5 * 60 * 1000;
    const phase = (now % cycleMs) / cycleMs;
    const sunLon = (0.5 - phase) * Math.PI * 2;
    const d = new Date(now);
    const startOfYear = Date.UTC(d.getUTCFullYear(), 0, 0);
    const dayOfYear = (now - startOfYear) / 86400000;
    const sunLat = (-23.44 * Math.PI / 180) * Math.cos((2 * Math.PI * (dayOfYear + 10)) / 365);
    const cl = Math.cos(sunLat);
    return [cl * Math.sin(sunLon), Math.sin(sunLat), cl * Math.cos(sunLon)];
  }

  function renderGlobe() {
    const st = initGlobeGL();
    if (!st) return;
    const { vw, vh, R } = globeMetrics();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(1, Math.round(vw * dpr));
    const ph = Math.max(1, Math.round(vh * dpr));
    if (globeCanvas.width !== pw || globeCanvas.height !== ph) {
      globeCanvas.width = pw;
      globeCanvas.height = ph;
    }
    const [sx, sy, sz] = realSunWorldDir();
    const { gl } = st;
    gl.viewport(0, 0, pw, ph);
    gl.uniform2f(st.uRes, pw, ph);
    gl.uniform1f(st.uRadius, R * dpr);
    gl.uniform1f(st.uRotY, globeRotY);
    gl.uniform1f(st.uRotX, globeRotX);
    gl.uniform1f(st.uHasHeight, st.hasHeight);
    gl.uniform1f(st.uHasNight, st.hasNight);
    gl.uniform1f(st.uClouds, 1);
    gl.uniform1f(st.uTime, (performance.now() - cloudStartTime) * 0.001);
    gl.uniform1f(st.uZoom, globeZoom);
    gl.uniform3f(st.uSunWorld, sx, sy, sz);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function syncCloudLoop() {
    const shouldRun = globeMode && document.body.contains(stage);
    if (shouldRun && !cloudAnimId) {
      const tick = () => {
        if (!globeMode || !document.body.contains(stage)) {
          cloudAnimId = 0;
          return;
        }
        renderGlobe();
        cloudAnimId = requestAnimationFrame(tick);
      };
      cloudAnimId = requestAnimationFrame(tick);
    } else if (!shouldRun && cloudAnimId) {
      cancelAnimationFrame(cloudAnimId);
      cloudAnimId = 0;
    }
  }

  function ensureTiles(needed) {
    tileCount = needed;
    const src = wm.image || 'images/world-map.jpg';
    if (canvas.dataset.src !== src) {
      canvas.dataset.src = src;
      canvas.style.backgroundImage = `url("${src.replace(/"/g, '\\"')}")`;
    }
  }

  function wrapAndClampPan() {
    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    const s = baseScale * zoom;
    const worldW = iw * s;
    const worldH = ih * s;
    if (worldW > 0) {
      tx = ((tx % worldW) + worldW) % worldW;
      if (tx > 0) tx -= worldW;
    }
    ty = worldH <= vh ? (vh - worldH) / 2 : clamp(ty, vh - worldH, 0);
  }

  function smoothPath(pts) {
    if (pts.length < 2) return '';
    if (pts.length === 2) return `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}L${pts[1][0].toFixed(1)},${pts[1][1].toFixed(1)}`;
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += `Q${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    d += `L${last[0].toFixed(1)},${last[1].toFixed(1)}`;
    return d;
  }

  function renderBorders() {
    if (!svgEl || !iw || !ih) return;
    if (!showOverlays) {
      svgEl.innerHTML = '';
      return;
    }
    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    svgEl.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
    svgEl.setAttribute('width', String(vw));
    svgEl.setAttribute('height', String(vh));

    const effZoom = globeMode ? globeZoom : zoom;
    const intlW = clamp(0.85 + effZoom * 0.28, 1.0, 2.2);
    const stateW = clamp(0.8 + effZoom * 0.16, 1.0, 1.6);
    const parts = [];

    if (globeMode) {
      const gm = globeMetrics();
      for (const b of borders) {
        const kind = b.kind === 'international' ? 'international' : 'state';
        const minZ = b.minZoom ?? (kind === 'state' ? 1.65 : 0);
        if (minZ && effZoom < minZ) continue;
        if (b.maxZoom && effZoom > b.maxZoom) continue;
        const raw = b.points || [];
        if (raw.length < 2) continue;
        const sw = (kind === 'international' ? intlW : stateW).toFixed(2);
        const cw = ((kind === 'international' ? intlW : stateW) + 1.4).toFixed(2);

        let seg = [];
        const flush = () => {
          if (seg.length >= 2) {
            const d = smoothPath(seg);
            parts.push(`<path class="map-border-casing map-border-${kind}-casing" style="stroke-width:${cw}" d="${d}"/>`);
            parts.push(`<path class="map-border map-border-${kind}" style="stroke-width:${sw}" d="${d}"/>`);
          }
          seg = [];
        };
        for (const [xp, yp] of raw) {
          const p = projectGlobe(xp, yp, gm);
          if (p.z > 0.04) seg.push([p.x, p.y]);
          else flush();
        }
        flush();
      }
      svgEl.innerHTML = parts.join('');
      return;
    }

    const s = baseScale * zoom;
    const worldW = iw * s;
    const worldH = ih * s;
    for (const b of borders) {
      const kind = b.kind === 'international' ? 'international' : 'state';
      const minZ = b.minZoom ?? (kind === 'state' ? 1.65 : 0);
      if (minZ && zoom < minZ) continue;
      if (b.maxZoom && zoom > b.maxZoom) continue;
      const raw = b.points || [];
      if (raw.length < 2) continue;
      const sw = (kind === 'international' ? intlW : stateW).toFixed(2);
      const cw = ((kind === 'international' ? intlW : stateW) + 1.4).toFixed(2);

      for (let k = 0; k < tileCount; k++) {
        const offsetX = tx + k * worldW;
        let minX = Infinity;
        let maxX = -Infinity;
        const pts = raw.map(([xp, yp]) => {
          const px = offsetX + (xp / 100) * worldW;
          const py = ty + (yp / 100) * worldH;
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
          return [px, py];
        });
        if (maxX < -40 || minX > vw + 40) continue;
        const d = smoothPath(pts);
        parts.push(`<path class="map-border-casing map-border-${kind}-casing" style="stroke-width:${cw}" d="${d}"/>`);
        parts.push(`<path class="map-border map-border-${kind}" style="stroke-width:${sw}" d="${d}"/>`);
      }
    }
    svgEl.innerHTML = parts.join('');
  }

  function renderMarkers() {
    if (!iw || !ih) return;
    const items = [];
    const effZoom = globeMode ? globeZoom : zoom;
    const labelScale = clamp(0.72 + (effZoom - 1) * 0.28, 0.72, 1.05);
    markersEl.style.setProperty('--map-label-scale', labelScale.toFixed(3));

    if (globeMode) {
      const gm = globeMetrics();
      if (showOverlays) {
        for (const m of markers) {
          if (m.minZoom && effZoom < m.minZoom) continue;
          if (m.maxZoom && effZoom > m.maxZoom) continue;
          const p = projectGlobe(Number(m.x), Number(m.y), gm);
          if (p.z <= 0.12) continue;
          const kind = esc(m.kind || 'city');
          const active = activeMarkerId === m.id ? ' active' : '';
          const isRegion = kind === 'nation' || kind === 'state';
          if (isRegion) {
            items.push(
              `<button type="button" class="map-region-label map-region-${kind}${active}" data-marker="${esc(m.id)}" style="transform:translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)">${esc(m.label)}</button>`
            );
          } else {
            items.push(
              `<button type="button" class="map-pin map-pin-${kind}${active}" data-marker="${esc(m.id)}" style="transform:translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)">` +
                `<span class="map-pin-dot"></span><span class="map-pin-label">${esc(m.label)}</span></button>`
            );
          }
        }
      }
      markersEl.innerHTML = items.join('');
      return;
    }

    const vw = stage.clientWidth;
    const s = baseScale * zoom;
    const worldW = iw * s;
    if (showOverlays) {
      for (const m of markers) {
        if (m.minZoom && zoom < m.minZoom) continue;
        if (m.maxZoom && zoom > m.maxZoom) continue;
        const baseX = tx + (Number(m.x) / 100) * worldW;
        const y = ty + (Number(m.y) / 100) * ih * s;
        const kind = esc(m.kind || 'city');
        const active = activeMarkerId === m.id ? ' active' : '';
        const isRegion = kind === 'nation' || kind === 'state';
        for (let k = 0; k < tileCount; k++) {
          const x = baseX + k * worldW;
          if (x < -140 || x > vw + 140) continue;
          if (isRegion) {
            items.push(
              `<button type="button" class="map-region-label map-region-${kind}${active}" data-marker="${esc(m.id)}" style="transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)">${esc(m.label)}</button>`
            );
          } else {
            items.push(
              `<button type="button" class="map-pin map-pin-${kind}${active}" data-marker="${esc(m.id)}" style="transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)">` +
                `<span class="map-pin-dot"></span><span class="map-pin-label">${esc(m.label)}</span></button>`
            );
          }
        }
      }
    }
    markersEl.innerHTML = items.join('');
  }

  function render() {
    if (!iw || !ih) return;
    if (globeMode) {
      renderGlobe();
      if (zoomLabel) zoomLabel.textContent = `${Math.round(globeZoom * 100)}%`;
      renderBorders();
      renderMarkers();
      return;
    }
    const vw = stage.clientWidth;
    const s = baseScale * zoom;
    const worldW = iw * s;
    const worldH = ih * s;
    ensureTiles(Math.max(3, Math.ceil(vw / Math.max(1, worldW)) + 2));
    wrapAndClampPan();
    canvas.style.backgroundSize = `${worldW.toFixed(2)}px ${worldH.toFixed(2)}px`;
    canvas.style.backgroundPosition = `${tx.toFixed(2)}px ${ty.toFixed(2)}px`;
    if (zoomLabel) zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    renderBorders();
    renderMarkers();
  }

  function fitView() {
    if (globeMode) {
      globeRotY = 0;
      globeRotX = 0.22;
      globeZoom = 1;
      render();
      return;
    }
    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    if (!iw || !ih || !vw || !vh) return;
    baseScale = Math.min(vw / iw, vh / ih);
    zoom = 1;
    tx = (vw - iw * baseScale) / 2;
    ty = (vh - ih * baseScale) / 2;
    render();
  }

  function zoomAt(factor, clientX, clientY) {
    if (!iw || !ih) return;
    if (globeMode) {
      globeZoom = clamp(globeZoom * factor, 0.85, 5);
      render();
      return;
    }
    const rect = stage.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const oldS = baseScale * zoom;
    const mx = (px - tx) / oldS;
    const my = (py - ty) / oldS;
    zoom = clamp(zoom * factor, 1, maxZoom);
    const newS = baseScale * zoom;
    tx = px - mx * newS;
    ty = py - my * newS;
    render();
  }

  function zoomCenter(factor) {
    const rect = stage.getBoundingClientRect();
    zoomAt(factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  function showPopup(m) {
    activeMarkerId = m.id;
    const art = m.article && BY_ID.has(m.article) ? BY_ID.get(m.article) : null;
    const summary = m.summary || (art ? clean(art.summary) : '');
    const kindName = { nation: 'Nation', state: 'State', capital: 'National capital', city: 'State capital', landmark: 'Landmark' }[m.kind] || 'Location';
    popupEl.innerHTML = `
      <button type="button" class="map-popup-close" id="mapPopupClose" aria-label="Close popup">${ico('close')}</button>
      <div class="eyebrow">${esc(kindName)}</div>
      <h3>${esc(m.label)}</h3>
      ${summary ? `<p>${esc(summary)}</p>` : ''}
      ${art ? `<a class="text-link" href="#/article/${esc(art.id)}">Read article ${ico('arrow')}</a>` : ''}`;
    popupEl.hidden = false;
    renderMarkers();
  }

  function hidePopup() {
    activeMarkerId = null;
    popupEl.hidden = true;
    renderMarkers();
  }

  function onImageReady() {
    iw = img.naturalWidth;
    ih = img.naturalHeight;
    fitView();
  }

  if (img.complete && img.naturalWidth) onImageReady();
  else img.addEventListener('load', onImageReady, { once: true });

  const ro = new ResizeObserver(() => {
    if (!iw || !ih) return;
    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    if (!vw || !vh) return;
    const prevBase = baseScale;
    baseScale = Math.min(vw / iw, vh / ih);
    if (zoom <= 1.001) {
      tx = (vw - iw * baseScale) / 2;
      ty = (vh - ih * baseScale) / 2;
    } else if (prevBase > 0) {
      const ratio = baseScale / prevBase;
      tx *= ratio;
      ty *= ratio;
    }
    render();
  });
  ro.observe(stage);

  stage.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 24;
      else if (e.deltaMode === 2) dy *= 300;
      const sensitivity = e.ctrlKey ? 0.012 : 0.0022;
      const factor = Math.exp(clamp(-dy * sensitivity, -0.45, 0.45));
      zoomAt(factor, e.clientX, e.clientY);
    },
    { passive: false }
  );

  stage.addEventListener('dblclick', (e) => {
    if (e.target.closest('.map-controls, .map-popup, .map-pin, .map-region-label')) return;
    zoomAt(e.shiftKey ? 0.5 : 1.85, e.clientX, e.clientY);
  });

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.map-controls, .map-popup, .map-pin, .map-region-label')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = false;

    if (pointers.size === 1) {
      dragStart = { x: e.clientX, y: e.clientY, tx, ty, rotY: globeRotY, rotX: globeRotX };
      stage.classList.add('is-dragging');
    } else if (pointers.size === 2) {
      const [p1, p2] = [...pointers.values()];
      pinchStart = {
        dist: Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1,
        zoom: globeMode ? globeZoom : zoom,
      };
      dragStart = null;
    }
  });

  stage.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 1 && dragStart) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      if (globeMode) {
        const { R } = globeMetrics();
        const scale = 1.15 / Math.max(80, R);
        globeRotY = dragStart.rotY + dx * scale;
        globeRotX = clamp(dragStart.rotX + dy * scale, -1.25, 1.25);
      } else {
        tx = dragStart.tx + dx;
        ty = dragStart.ty + dy;
      }
      render();
    } else if (pointers.size === 2 && pinchStart) {
      moved = true;
      const [p1, p2] = [...pointers.values()];
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      if (globeMode) {
        globeZoom = clamp(pinchStart.zoom * (dist / pinchStart.dist), 0.85, 5);
        render();
      } else {
        const targetZoom = clamp(pinchStart.zoom * (dist / pinchStart.dist), 1, maxZoom);
        zoomAt(targetZoom / zoom, midX, midY);
      }
    }
  });

  function endPointer(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size === 0) {
      stage.classList.remove('is-dragging');
      dragStart = null;
      pinchStart = null;
    } else if (pointers.size === 1) {
      const [rem] = [...pointers.values()];
      dragStart = { x: rem.x, y: rem.y, tx, ty, rotY: globeRotY, rotX: globeRotX };
      pinchStart = null;
    }
  }

  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);

  markersEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-marker]');
    if (!btn) return;
    const m = markers.find((x) => x.id === btn.dataset.marker);
    if (m) showPopup(m);
  });

  popupEl.addEventListener('click', (e) => {
    if (e.target.closest('#mapPopupClose')) hidePopup();
  });

  $('#mapZoomIn')?.addEventListener('click', () => zoomCenter(1.5));
  $('#mapZoomOut')?.addEventListener('click', () => zoomCenter(1 / 1.5));
  $('#mapFitBtn')?.addEventListener('click', fitView);
  $('#mapResetBtn')?.addEventListener('click', () => {
    hidePopup();
    fitView();
  });
  overlayBtn?.addEventListener('click', () => {
    showOverlays = !showOverlays;
    overlayBtn.setAttribute('aria-pressed', String(showOverlays));
    if (!showOverlays) hidePopup();
    render();
  });
  globeBtn?.addEventListener('click', () => {
    globeMode = !globeMode;
    globeBtn.setAttribute('aria-pressed', String(globeMode));
    stage.classList.toggle('is-globe', globeMode);
    if (globeCanvas) globeCanvas.hidden = !globeMode;
    canvas.hidden = globeMode;
    if (globeMode) {
      const st = initGlobeGL();
      if (!st) {
        globeMode = false;
        globeBtn.setAttribute('aria-pressed', 'false');
        stage.classList.remove('is-globe');
        if (globeCanvas) globeCanvas.hidden = true;
        canvas.hidden = false;
        toast('WebGL is not available in this browser');
        return;
      }
    }
    render();
    syncCloudLoop();
  });
}

function initEmbeddedMap(view) {
  const stage = $('#articleMapStage');
  const canvas = $('#articleMapCanvas');
  const svgEl = $('#articleMapSvg');
  const img = $('#articleMapImg');
  const markersEl = $('#articleMapMarkers');
  const popupEl = $('#articleMapPopup');
  const zoomLabel = $('#articleMapZoomLabel');
  if (!stage || !canvas || !img || !view) return;

  const wm = DATA.worldMap || {};
  const maxZoom = Math.max(2, Number(wm.maxZoom) || 8);
  const markers = Array.isArray(wm.markers) ? wm.markers : [];
  const borders = Array.isArray(wm.borders) ? wm.borders : [];

  let iw = 0;
  let ih = 0;
  let baseScale = 1;
  let zoom = 1;
  let tx = 0;
  let ty = 0;
  let tileCount = 0;
  let activeMarkerId = null;

  const pointers = new Map();
  let dragStart = null;
  let pinchStart = null;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function ensureTiles(needed) {
    tileCount = needed;
    const src = wm.image || 'images/world-map.jpg';
    if (canvas.dataset.src !== src) {
      canvas.dataset.src = src;
      canvas.style.backgroundImage = `url("${src.replace(/"/g, '\\"')}")`;
    }
  }

  function wrapAndClampPan() {
    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    const s = baseScale * zoom;
    const worldW = iw * s;
    const worldH = ih * s;
    if (worldW > 0) {
      tx = ((tx % worldW) + worldW) % worldW;
      if (tx > 0) tx -= worldW;
    }
    ty = worldH <= vh ? (vh - worldH) / 2 : clamp(ty, vh - worldH, 0);
  }

  function smoothPath(pts) {
    if (pts.length < 2) return '';
    if (pts.length === 2) return `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}L${pts[1][0].toFixed(1)},${pts[1][1].toFixed(1)}`;
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += `Q${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    d += `L${last[0].toFixed(1)},${last[1].toFixed(1)}`;
    return d;
  }

  function renderBorders() {
    if (!svgEl || !iw || !ih) return;
    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    svgEl.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
    svgEl.setAttribute('width', String(vw));
    svgEl.setAttribute('height', String(vh));
    const s = baseScale * zoom;
    const worldW = iw * s;
    const worldH = ih * s;
    const intlW = clamp(0.85 + zoom * 0.28, 1.0, 2.2);
    const stateW = clamp(0.8 + zoom * 0.16, 1.0, 1.6);
    const parts = [];
    for (const b of borders) {
      const kind = b.kind === 'international' ? 'international' : 'state';
      const minZ = b.minZoom ?? (kind === 'state' ? 1.65 : 0);
      if (minZ && zoom < minZ) continue;
      if (b.maxZoom && zoom > b.maxZoom) continue;
      const raw = b.points || [];
      if (raw.length < 2) continue;
      const sw = (kind === 'international' ? intlW : stateW).toFixed(2);
      const cw = ((kind === 'international' ? intlW : stateW) + 1.4).toFixed(2);
      for (let k = 0; k < tileCount; k++) {
        const offsetX = tx + k * worldW;
        let minX = Infinity, maxX = -Infinity;
        const pts = raw.map(([xp, yp]) => {
          const px = offsetX + (xp / 100) * worldW;
          const py = ty + (yp / 100) * worldH;
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
          return [px, py];
        });
        if (maxX < -40 || minX > vw + 40) continue;
        const d = smoothPath(pts);
        parts.push(`<path class="map-border-casing map-border-${kind}-casing" style="stroke-width:${cw}" d="${d}"/>`);
        parts.push(`<path class="map-border map-border-${kind}" style="stroke-width:${sw}" d="${d}"/>`);
      }
    }
    svgEl.innerHTML = parts.join('');
  }

  function renderMarkers() {
    if (!iw || !ih) return;
    const vw = stage.clientWidth;
    const s = baseScale * zoom;
    const worldW = iw * s;
    const labelScale = clamp(0.72 + (zoom - 1) * 0.28, 0.72, 1.05);
    markersEl.style.setProperty('--map-label-scale', labelScale.toFixed(3));
    const items = [];
    for (const m of markers) {
      if (m.minZoom && zoom < m.minZoom) continue;
      if (m.maxZoom && zoom > m.maxZoom) continue;
      const baseX = tx + (Number(m.x) / 100) * worldW;
      const y = ty + (Number(m.y) / 100) * ih * s;
      const kind = esc(m.kind || 'city');
      const active = activeMarkerId === m.id ? ' active' : '';
      const isRegion = kind === 'nation' || kind === 'state';
      for (let k = 0; k < tileCount; k++) {
        const x = baseX + k * worldW;
        if (x < -140 || x > vw + 140) continue;
        if (isRegion) {
          items.push(
            `<button type="button" class="map-region-label map-region-${kind}${active}" data-marker="${esc(m.id)}" style="transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)">${esc(m.label)}</button>`
          );
        } else {
          items.push(
            `<button type="button" class="map-pin map-pin-${kind}${active}" data-marker="${esc(m.id)}" style="transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)">` +
              `<span class="map-pin-dot"></span><span class="map-pin-label">${esc(m.label)}</span></button>`
          );
        }
      }
    }
    markersEl.innerHTML = items.join('');
  }

  function render() {
    if (!iw || !ih) return;
    const vw = stage.clientWidth;
    const s = baseScale * zoom;
    const worldW = iw * s;
    const worldH = ih * s;
    ensureTiles(Math.max(3, Math.ceil(vw / Math.max(1, worldW)) + 2));
    wrapAndClampPan();
    canvas.style.backgroundSize = `${worldW.toFixed(2)}px ${worldH.toFixed(2)}px`;
    canvas.style.backgroundPosition = `${tx.toFixed(2)}px ${ty.toFixed(2)}px`;
    if (zoomLabel) zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    renderBorders();
    renderMarkers();
  }

  function focusView() {
    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    if (!iw || !ih || !vw || !vh) return;
    baseScale = Math.min(vw / iw, vh / ih);
    zoom = clamp(Number(view.zoom) || 2.5, 1, maxZoom);
    const s = baseScale * zoom;
    tx = vw / 2 - (Number(view.x) / 100) * iw * s;
    ty = vh / 2 - (Number(view.y) / 100) * ih * s;
    render();
  }

  function zoomAt(factor, clientX, clientY) {
    if (!iw || !ih) return;
    const rect = stage.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const oldS = baseScale * zoom;
    const mx = (px - tx) / oldS;
    const my = (py - ty) / oldS;
    zoom = clamp(zoom * factor, 1, maxZoom);
    const newS = baseScale * zoom;
    tx = px - mx * newS;
    ty = py - my * newS;
    render();
  }

  function zoomCenter(factor) {
    const rect = stage.getBoundingClientRect();
    zoomAt(factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  function showPopup(m) {
    activeMarkerId = m.id;
    const art = m.article && BY_ID.has(m.article) ? BY_ID.get(m.article) : null;
    const summary = m.summary || (art ? clean(art.summary) : '');
    const kindName = { nation: 'Nation', state: 'State', capital: 'National capital', city: 'State capital', landmark: 'Landmark' }[m.kind] || 'Location';
    popupEl.innerHTML = `
      <button type="button" class="map-popup-close" id="articleMapPopupClose" aria-label="Close popup">${ico('close')}</button>
      <div class="eyebrow">${esc(kindName)}</div>
      <h3>${esc(m.label)}</h3>
      ${summary ? `<p>${esc(summary)}</p>` : ''}
      ${art ? `<a class="text-link" href="#/article/${esc(art.id)}">Read article ${ico('arrow')}</a>` : ''}`;
    popupEl.hidden = false;
    renderMarkers();
  }

  function hidePopup() {
    activeMarkerId = null;
    popupEl.hidden = true;
    renderMarkers();
  }

  function onReady() {
    iw = img.naturalWidth;
    ih = img.naturalHeight;
    focusView();
  }
  if (img.complete && img.naturalWidth) onReady();
  else img.addEventListener('load', onReady, { once: true });

  const ro = new ResizeObserver(() => {
    if (!iw || !ih) return;
    focusView();
  });
  ro.observe(stage);

  // Only capture wheel zoom on Ctrl+scroll / trackpad pinch so normal page scrolling works smoothly
  stage.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 24;
      const factor = Math.exp(clamp(-dy * 0.012, -0.45, 0.45));
      zoomAt(factor, e.clientX, e.clientY);
    },
    { passive: false }
  );

  stage.addEventListener('dblclick', (e) => {
    if (e.target.closest('.map-controls, .map-popup, .map-pin, .map-region-label')) return;
    zoomAt(e.shiftKey ? 0.5 : 1.75, e.clientX, e.clientY);
  });

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.map-controls, .map-popup, .map-pin, .map-region-label')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      dragStart = { x: e.clientX, y: e.clientY, tx, ty };
      stage.classList.add('is-dragging');
    } else if (pointers.size === 2) {
      const [p1, p2] = [...pointers.values()];
      pinchStart = { dist: Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1, zoom };
      dragStart = null;
    }
  });

  stage.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1 && dragStart) {
      tx = dragStart.tx + (e.clientX - dragStart.x);
      ty = dragStart.ty + (e.clientY - dragStart.y);
      render();
    } else if (pointers.size === 2 && pinchStart) {
      const [p1, p2] = [...pointers.values()];
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
      const targetZoom = clamp(pinchStart.zoom * (dist / pinchStart.dist), 1, maxZoom);
      zoomAt(targetZoom / zoom, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
    }
  });

  function endPtr(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size === 0) {
      stage.classList.remove('is-dragging');
      dragStart = null;
      pinchStart = null;
    } else if (pointers.size === 1) {
      const [rem] = [...pointers.values()];
      dragStart = { x: rem.x, y: rem.y, tx, ty };
      pinchStart = null;
    }
  }
  stage.addEventListener('pointerup', endPtr);
  stage.addEventListener('pointercancel', endPtr);

  markersEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-marker]');
    if (!btn) return;
    const m = markers.find((x) => x.id === btn.dataset.marker);
    if (m) showPopup(m);
  });
  popupEl.addEventListener('click', (e) => {
    if (e.target.closest('#articleMapPopupClose')) hidePopup();
  });

  $('#articleMapZoomIn')?.addEventListener('click', () => zoomCenter(1.4));
  $('#articleMapZoomOut')?.addEventListener('click', () => zoomCenter(1 / 1.4));
  $('#articleMapFitBtn')?.addEventListener('click', () => {
    hidePopup();
    focusView();
  });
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
  if (activeAudio) {
    activeAudio.pause();
    activeAudio = null;
  }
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
  else if (type === 'map') html = worldMapPage();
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
  if ($('#worldMapStage')) {
    initWorldMap();
  }
  if ($('#articleMapStage') && type === 'article') {
    const art = BY_ID.get(decodeURIComponent(id || ''));
    if (art?.mapView) initEmbeddedMap(art.mapView);
  }
  if (document.querySelector('[data-anthem-player]')) {
    initAnthemPlayers();
  }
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
