#!/usr/bin/env node
/**
 * Zero-dependency build & validation script for the Season 1 Roleplay Reference.
 *
 * Reads:
 *   content/<category>/*.md      (all articles; ignores content/_retconned/)
 *   content/site.json            (version, coverageNote, featured, defaultSearch)
 *   content/timeline.json        (timeline entries)
 *   content/where-we-left-off.json (late-scene positions)
 *
 * Writes:
 *   data/site-data.js            (window.SITE_DATA = ...; works on GitHub Pages & file://)
 *
 * Usage:
 *   node scripts/build.mjs          # validate and build data/site-data.js
 *   node scripts/build.mjs --check  # validate only, do not write
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const OUT_FILE = path.join(ROOT, 'data', 'site-data.js');

const FOLDER_TO_KIND = {
  guides: 'guide',
  nations: 'nation',
  characters: 'character',
  places: 'place',
  events: 'event',
  organizations: 'institution',
  lore: 'lore',
  continuity: 'continuity',
};

const checkOnly = process.argv.includes('--check');

function unquoteScalar(raw) {
  const s = raw.trim();
  if (!s) return '';
  if (s.startsWith('"') && s.endsWith('"')) {
    try {
      return JSON.parse(s);
    } catch {
      return s.slice(1, -1);
    }
  }
  if (s.startsWith("'") && s.endsWith("'")) {
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return null;
  if (s === '[]') return [];
  if (s === '{}') return {};
  return s;
}

/**
 * Parse the constrained YAML frontmatter used in content articles.
 * Supports:
 *   - key: scalar (plain, double-quoted, single-quoted, or multiline | block)
 *   - key:\n  - scalar (string arrays)
 *   - key:\n  SubKey: Value (ordered key/value maps, preserving order for facts)
 *   - key:\n  - field: val\n    field2: val2 (arrays of flat objects, e.g. sources)
 */
function parseFrontmatter(yamlText, filePath) {
  const lines = yamlText.replace(/\r\n/g, '\n').split('\n');
  const data = {};
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) {
      i++;
      continue;
    }

    const topMatch = line.match(/^([A-Za-z0-9_-]+):(?:\s*(.*))?$/);
    if (!topMatch) {
      throw new Error(`Invalid frontmatter line in ${filePath}:${i + 1}: ${line}`);
    }

    const key = topMatch[1];
    const rest = (topMatch[2] ?? '').trim();

    if (rest === '|' || rest === '|-') {
      const blockLines = [];
      i++;
      let baseIndent = null;
      while (i < lines.length) {
        const bl = lines[i];
        if (bl.trim() === '') {
          blockLines.push('');
          i++;
          continue;
        }
        const indentMatch = bl.match(/^(\s+)/);
        if (!indentMatch) break;
        if (baseIndent === null) baseIndent = indentMatch[1].length;
        if (indentMatch[1].length < baseIndent) break;
        blockLines.push(bl.slice(baseIndent));
        i++;
      }
      data[key] = blockLines.join('\n').replace(/\n+$/, '');
      continue;
    }

    if (rest !== '') {
      data[key] = unquoteScalar(rest);
      i++;
      continue;
    }

    // Nested block (array or map)
    i++;
    const nestedLines = [];
    while (i < lines.length) {
      const nl = lines[i];
      if (nl.trim() === '' || nl.trim().startsWith('#')) {
        i++;
        continue;
      }
      if (!/^\s+/.test(nl)) break;
      nestedLines.push(nl);
      i++;
    }

    if (nestedLines.length === 0) {
      data[key] = [];
      continue;
    }

    if (nestedLines[0].trim().startsWith('- ')) {
      // Array of scalars OR array of flat objects
      const items = [];
      let j = 0;
      while (j < nestedLines.length) {
        const trimmed = nestedLines[j].trim();
        if (!trimmed.startsWith('- ')) {
          throw new Error(`Expected list item in ${filePath} under "${key}": ${trimmed}`);
        }
        const afterDash = trimmed.slice(2);
        const objMatch = afterDash.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (objMatch && key === 'sources') {
          const obj = {};
          obj[objMatch[1]] = unquoteScalar(objMatch[2]);
          j++;
          while (j < nestedLines.length && !nestedLines[j].trim().startsWith('- ')) {
            const sub = nestedLines[j].trim().match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
            if (sub) obj[sub[1]] = unquoteScalar(sub[2]);
            j++;
          }
          items.push(obj);
        } else {
          items.push(unquoteScalar(afterDash));
          j++;
        }
      }
      data[key] = items;
    } else {
      // Key-value map (preserve insertion order as array of [k, v] for facts)
      const pairs = [];
      const obj = {};
      for (let j = 0; j < nestedLines.length; j++) {
        const trimmed = nestedLines[j].trim();
        // Match quoted or unquoted key before colon
        let k, vRaw;
        if (trimmed.startsWith('"')) {
          const m = trimmed.match(/^("(?:[^"\\]|\\.)*"):\s*(.*)$/);
          if (!m) throw new Error(`Invalid map entry in ${filePath} under "${key}": ${trimmed}`);
          k = unquoteScalar(m[1]);
          vRaw = m[2];
        } else {
          const colonIdx = trimmed.indexOf(':');
          if (colonIdx < 0) throw new Error(`Invalid map entry in ${filePath} under "${key}": ${trimmed}`);
          k = trimmed.slice(0, colonIdx).trim();
          vRaw = trimmed.slice(colonIdx + 1).trim();
        }
        const v = unquoteScalar(vRaw);
        pairs.push([k, v]);
        obj[k] = v;
      }
      data[key] = key === 'facts' ? pairs : obj;
    }
  }

  return data;
}

function parseArticleMarkdown(rawText, filePath, folderName) {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`Missing YAML frontmatter in ${filePath}`);
  }

  const fm = parseFrontmatter(match[1], filePath);
  const body = match[2].trim();

  // Split markdown body into [heading, prose] pairs on ## Heading lines
  const sections = [];
  const headingRegex = /^##\s+(.+)$/gm;
  let lastHeading = null;
  let lastStart = 0;
  let m;

  while ((m = headingRegex.exec(body)) !== null) {
    if (lastHeading !== null) {
      sections.push([lastHeading, body.slice(lastStart, m.index).trim()]);
    }
    lastHeading = m[1].trim();
    lastStart = m.index + m[0].length;
  }
  if (lastHeading !== null) {
    sections.push([lastHeading, body.slice(lastStart).trim()]);
  }

  const id = path.basename(filePath, '.md');
  const kind = fm.kind || FOLDER_TO_KIND[folderName];

  // Auto-calculate word count from clean prose (matches original site-data convention)
  const cleanText = sections
    .map(([, text]) =>
      text
        .replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, '')
        .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, label) => label || target)
    )
    .join(' ');
  const wordCount = cleanText.trim() ? cleanText.trim().split(/\s+/).length : 0;

  const article = {
    id,
    kind,
    title: fm.title ?? '',
    summary: fm.summary ?? '',
    sections,
    facts: Array.isArray(fm.facts) ? fm.facts : [],
    related: Array.isArray(fm.related) ? fm.related : [],
    tags: Array.isArray(fm.tags) ? fm.tags : [],
    status: fm.status || 'story',
    channels: Array.isArray(fm.channels) ? fm.channels : [],
    sources: Array.isArray(fm.sources) ? fm.sources : [],
    aliases: Array.isArray(fm.aliases) ? fm.aliases : [],
    wordCount,
  };

  if (fm.coverage) {
    article.coverage = fm.coverage;
  }
  if (fm.nation) {
    article.nation = String(fm.nation);
  }
  if (fm.last && (fm.last.date || fm.last.text)) {
    article.last = [String(fm.last.date ?? ''), String(fm.last.text ?? '')];
  }
  if (fm.image) {
    article.image = String(fm.image).trim();
    if (fm.imageAlt) article.imageAlt = String(fm.imageAlt).trim();
    if (fm.imageCaption) article.imageCaption = String(fm.imageCaption).trim();
  }
  if (fm.mapView && typeof fm.mapView === 'object' && fm.mapView.x !== undefined && fm.mapView.y !== undefined) {
    article.mapView = {
      x: Number(fm.mapView.x),
      y: Number(fm.mapView.y),
      zoom: Number(fm.mapView.zoom) || 2.5,
    };
  }
  if (fm.anthem) {
    if (typeof fm.anthem === 'string') {
      article.anthem = { title: 'National Anthem', src: fm.anthem.trim() };
    } else if (typeof fm.anthem === 'object' && fm.anthem.src) {
      article.anthem = {
        title: String(fm.anthem.title || 'National Anthem').trim(),
        src: String(fm.anthem.src).trim(),
      };
      if (fm.anthem.lyrics) {
        article.anthem.lyrics = String(fm.anthem.lyrics).trim();
      }
    }
  }

  return article;
}

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function main() {
  const errors = [];
  const warnings = [];
  const articles = [];
  const seenIds = new Map();

  for (const folder of Object.keys(FOLDER_TO_KIND)) {
    const dir = path.join(CONTENT_DIR, folder);
    if (!fs.existsSync(dir)) continue;

    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.md'))
      .sort((a, b) => a.localeCompare(b));

    for (const file of files) {
      const fullPath = path.join(dir, file);
      const relPath = path.relative(ROOT, fullPath);
      try {
        const raw = fs.readFileSync(fullPath, 'utf8');
        const article = parseArticleMarkdown(raw, relPath, folder);

        if (seenIds.has(article.id)) {
          errors.push(`Duplicate article ID "${article.id}" in ${relPath} (already defined in ${seenIds.get(article.id)})`);
          continue;
        }
        seenIds.set(article.id, relPath);

        if (!article.title) errors.push(`${relPath}: missing "title"`);
        if (!article.summary) warnings.push(`${relPath}: missing "summary"`);
        if (article.sections.length === 0) warnings.push(`${relPath}: no "## Section" headings found`);

        articles.push(article);
      } catch (err) {
        errors.push(`${relPath}: ${err.message}`);
      }
    }
  }

  const byId = new Set(articles.map((a) => a.id));

  const isExternalUrl = (p) => /^(?:https?:|data:|\/\/)/i.test(p);

  // Validate internal wikilinks, related links, place nation refs, and local image paths
  for (const a of articles) {
    const relPath = seenIds.get(a.id);
    if (a.image && !isExternalUrl(a.image)) {
      const imgPath = path.resolve(ROOT, a.image);
      if (!fs.existsSync(imgPath)) {
        warnings.push(`${relPath}: image file "${a.image}" not found`);
      }
    }
    if (a.anthem?.src && !isExternalUrl(a.anthem.src)) {
      const audioPath = path.resolve(ROOT, a.anthem.src);
      if (!fs.existsSync(audioPath)) {
        warnings.push(`${relPath}: anthem audio file "${a.anthem.src}" not found`);
      }
    }
    if (a.nation && !byId.has(a.nation)) {
      warnings.push(`${relPath}: broken nation reference "${a.nation}"`);
    }
    for (const relId of a.related) {
      if (!byId.has(relId)) {
        warnings.push(`${relPath}: broken related link "${relId}"`);
      }
    }
    for (const [heading, text] of a.sections) {
      for (const m of text.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) {
        if (!byId.has(m[1])) {
          warnings.push(`${relPath} (section "${heading}"): broken wikilink [[${m[1]}]]`);
        }
      }
      for (const m of text.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
        const src = m[1];
        if (!isExternalUrl(src) && !fs.existsSync(path.resolve(ROOT, src))) {
          warnings.push(`${relPath} (section "${heading}"): image file "${src}" not found`);
        }
      }
    }
  }

  // Load site metadata, timeline, where-we-left-off, and optional world-map
  const site = loadJson(path.join(CONTENT_DIR, 'site.json'));
  const timeline = loadJson(path.join(CONTENT_DIR, 'timeline.json'));
  const where = loadJson(path.join(CONTENT_DIR, 'where-we-left-off.json'));
  const worldMapPath = path.join(CONTENT_DIR, 'world-map.json');
  const worldMap = fs.existsSync(worldMapPath) ? loadJson(worldMapPath) : null;

  if (worldMap) {
    if (worldMap.image && !isExternalUrl(worldMap.image) && !fs.existsSync(path.resolve(ROOT, worldMap.image))) {
      warnings.push(`content/world-map.json: map image "${worldMap.image}" not found`);
    }
    if (worldMap.nightImage && !isExternalUrl(worldMap.nightImage) && !fs.existsSync(path.resolve(ROOT, worldMap.nightImage))) {
      warnings.push(`content/world-map.json: night image "${worldMap.nightImage}" not found`);
    }
    if (worldMap.heightmap && !isExternalUrl(worldMap.heightmap) && !fs.existsSync(path.resolve(ROOT, worldMap.heightmap))) {
      warnings.push(`content/world-map.json: heightmap "${worldMap.heightmap}" not found`);
    }
    for (const marker of worldMap.markers || []) {
      if (marker.article && !byId.has(marker.article)) {
        warnings.push(`content/world-map.json: marker "${marker.label || marker.id}" references missing article "${marker.article}"`);
      }
    }
  }

  for (const id of site.featured || []) {
    if (!byId.has(id)) warnings.push(`content/site.json: featured ID "${id}" does not match any active article`);
  }
  for (const id of site.defaultSearch || []) {
    if (!byId.has(id)) warnings.push(`content/site.json: defaultSearch ID "${id}" does not match any active article`);
  }
  for (const entry of timeline) {
    if (entry.article && !byId.has(entry.article)) {
      warnings.push(`content/timeline.json: entry "${entry.title}" references missing article "${entry.article}"`);
    }
  }
  for (const entry of where) {
    for (const linkId of entry.links || []) {
      if (!byId.has(linkId)) {
        warnings.push(`content/where-we-left-off.json: entry "${entry.title}" references missing article "${linkId}"`);
      }
    }
  }

  // Count retconned files (for informational summary)
  const retconnedDir = path.join(CONTENT_DIR, '_retconned');
  let retconnedCount = 0;
  if (fs.existsSync(retconnedDir)) {
    const countMd = (d) => {
      for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
        if (entry.isDirectory()) countMd(path.join(d, entry.name));
        else if (entry.name.endsWith('.md') && entry.name.toLowerCase() !== 'readme.md') retconnedCount++;
      }
    };
    countMd(retconnedDir);
  }

  if (warnings.length) {
    console.warn(`\nWarnings (${warnings.length}):`);
    for (const w of warnings) console.warn(`  - ${w}`);
  }
  if (errors.length) {
    console.error(`\nErrors (${errors.length}):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  const outputData = {
    articles,
    timeline,
    where,
    worldMap,
    version: site.version,
    coverageNote: site.coverageNote,
    featured: site.featured || [],
    defaultSearch: site.defaultSearch || [],
  };

  if (!checkOnly) {
    fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
    const js = `// Generated by scripts/build.mjs — do not edit by hand.\nwindow.SITE_DATA = ${JSON.stringify(outputData)};\n`;
    fs.writeFileSync(OUT_FILE, js, 'utf8');
    console.log(
      `Built ${path.relative(ROOT, OUT_FILE)} (${articles.length} active articles, ${retconnedCount} retconned, ${timeline.length} timeline, ${where.length} where-we-left-off).`
    );
  } else {
    console.log(
      `Check passed: ${articles.length} active articles, ${retconnedCount} retconned, ${warnings.length} warnings, 0 errors.`
    );
  }
}

main();
