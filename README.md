# Season 1 · Roleplay Reference

A static roleplay reference archive hosted on GitHub Pages.

## Repository Layout

```text
├── index.html                  # HTML shell (open directly or serve on GitHub Pages)
├── css/styles.css              # Site styles
├── js/app.js                   # Client-side routing, search, and rendering
├── data/site-data.js           # Generated data bundle (rebuilt from content/)
├── scripts/build.mjs           # Zero-dependency Node.js compiler & link validator
└── content/
    ├── site.json               # Edition metadata, featured characters, default search IDs
    ├── timeline.json           # Timeline entries
    ├── where-we-left-off.json  # Late-scene positions
    ├── characters/             # Character biographies & backgrounds
    ├── nations/                # Nations & governments
    ├── places/                 # Cities, homes, hives, and realms
    ├── events/                 # Major storylines & conflicts
    ├── organizations/          # Institutions, companies, and military groups
    ├── lore/                   # World lore & rules of the setting
    ├── continuity/             # Competing drafts & rollback notes
    ├── guides/                 # Getting started & editorial notes
    └── _retconned/             # Excluded articles kept for reference
```

## Editing & Adding Articles

### Quick edits on GitHub (no Node required)
Edit any `.md` or `.json` file under `content/` directly in the GitHub web UI and commit to `main`. The GitHub Actions workflow (`.github/workflows/deploy-pages.yml`) automatically runs `node scripts/build.mjs` and deploys the updated site to GitHub Pages.

### Local edits
1. Edit any Markdown file in `content/<category>/<id>.md` (or add a new `.md` file; the filename becomes the article ID).
2. Use `## Section Title` for article sections and `[[article-id]]` or `[[article-id|Display Text]]` for internal links.
3. Optional: rebuild locally to preview changes or check for broken links:
   ```bash
   node scripts/build.mjs
   ```
4. Commit and push to `main`.

## Adding Images to Articles

Images are completely optional — if an article has no image set, nothing is rendered.

### Featured / portrait image (frontmatter)
Drop your image into an `images/` folder (e.g. `images/characters/midnight-breeze.png`) or use a direct image URL, then add `image` (plus optional `imageAlt` and `imageCaption`) to the article's YAML frontmatter:

```yaml
image: images/characters/midnight-breeze.png
imageAlt: Portrait of King Midnight Breeze
imageCaption: King Midnight Breeze at Canterhorn Castle.
```

This displays at the top of the article sidebar on desktop (and above the article on mobile), and also replaces the initials monogram if the character is featured on the home page.

### Inline images (article body)
Place a standard Markdown image on its own paragraph anywhere in an article:

```markdown
![Canterhorn Castle skyline](images/places/canterhorn.jpg "Optional caption shown below the image")
```

Running `node scripts/build.mjs` will warn you if a local image path doesn't exist.

## Retconning Articles

To remove an article from the live site without losing its text:

1. Move its `.md` file from `content/<category>/` into `content/_retconned/`.
2. Run `node scripts/build.mjs`.
3. Check the printed warnings — the build script automatically lists any remaining `[[wikilinks]]`, `related` links, `timeline.json` entries, `where-we-left-off.json` links, or `site.json` featured slots that still point to the retconned article.
4. Clean up those references, re-run `node scripts/build.mjs`, and push.

To validate links without writing `data/site-data.js`:

```bash
node scripts/build.mjs --check
```

## Local Preview

Because the site loads `data/site-data.js` via a standard `<script>` tag, you can either:
- Double-click `index.html` directly in your browser, **or**
- Run a local server (e.g. `python -m http.server 8000`) and visit `http://localhost:8000`.
