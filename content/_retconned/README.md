# Retconned Articles

Move any `.md` file from `content/<category>/` into this folder (or a subfolder here) to remove it from the live site while keeping its text in git history for reference.

After moving files, run `node scripts/build.mjs` — it will rebuild `data/site-data.js` and list any remaining links in other articles, `timeline.json`, `where-we-left-off.json`, or `site.json` that still point to the retconned entry.
