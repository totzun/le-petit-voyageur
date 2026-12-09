#!/usr/bin/env node
// Writes sitemap.xml and robots.txt from index.html's canonical address and the pages in episodes/.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let base = readFileSync(join(ROOT, 'index.html'), 'utf8').match(/<link rel="canonical" href="([^"]+)"/)?.[1];
if (!base) { console.error('index.html has no canonical link'); process.exit(1); }
if (!base.endsWith('/')) base += '/';

const episodes = readdirSync(join(ROOT, 'episodes'))
  .filter((f) => f.endsWith('.html') && !f.startsWith('_'))
  .sort();
const urls = [base, ...episodes.map((f) => `${base}episodes/${f}`)];

writeFileSync(join(ROOT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => `  <url><loc>${u}</loc></url>\n`).join('') + '</urlset>\n');
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${base}sitemap.xml\n`);
console.log(`sitemap.xml: ${urls.length} urls`);
