#!/usr/bin/env node
// Usage: node scripts/new-episode.mjs <slug> "<title>" ["<description>"]
// Needs assets first: scripts/make-assets.sh <source.mp4> <slug>
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const fail = (msg) => { console.error(msg); process.exit(1); };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const [slug, title, desc] = process.argv.slice(2);
if (!slug || !title || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  fail('usage: node scripts/new-episode.mjs <slug-like-this> "<title>" ["<description>"]');
}
if (existsSync(join(ROOT, 'episodes', `${slug}.html`))) fail(`episodes/${slug}.html already exists`);

const assets = [`assets/video/${slug}.mp4`, `assets/img/${slug}-poster.jpg`, `assets/img/${slug}-og.jpg`];
const missing = assets.filter((a) => !existsSync(join(ROOT, a)));
if (missing.length) fail(`Missing: ${missing.join(', ')}\nRun first: scripts/make-assets.sh <source.mp4> ${slug}`);

export function isoDuration(seconds) {
  const s = Math.round(seconds);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return 'PT' + (m ? `${m}M` : '') + (r || !m ? `${r}S` : '');
}

const home = readFileSync(join(ROOT, 'index.html'), 'utf8');
let base = home.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
if (!base) fail('index.html has no canonical link');
if (!base.endsWith('/')) base += '/';

const seconds = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(ROOT, assets[0])], { encoding: 'utf8' }));
const description = desc || `The Little Traveler steps into a new painting: ${title}. A short, quiet journey.`;
const jsonld = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: title,
  description,
  thumbnailUrl: `${base}${assets[1]}`,
  contentUrl: `${base}${assets[0]}`,
  duration: isoDuration(seconds),
}, null, 2).replace(/</g, '\\u003c');

const values = { slug, title: esc(title), description: esc(description), base, jsonld };
let html = readFileSync(join(ROOT, 'episodes/_template.html'), 'utf8');
for (const [k, v] of Object.entries(values)) html = html.replaceAll(`{{${k}}}`, () => v);
if (!base.includes('example.invalid')) html = html.replace(' data-todo="site-url"', '');

if (description.length > 160) console.error(`Warning: description is ${description.length} characters; keep it under 160 (pass your own as the third argument).`);

// Link the new episode after the current latest one (order = order of cards on the home page).
const SOON = 'More journeys soon';
const cards = [...home.matchAll(/<a class="card" href="episodes\/([a-z0-9-]+)\.html"/g)].map((m) => m[1]);
const prev = cards.at(-1);
if (prev) {
  const prevFile = join(ROOT, 'episodes', `${prev}.html`);
  if (existsSync(prevFile)) {
    writeFileSync(prevFile, readFileSync(prevFile, 'utf8').replace(`<span>${SOON}</span>`, `<a href="${slug}.html">Next journey →</a>`));
  }
  html = html.replace(`<span>${SOON}</span>`, `<a href="${prev}.html">← Previous journey</a> · <span>${SOON}</span>`);
}

// Add its card to the home grid, just before the "soon" card.
const card = `    <li><a class="card" href="episodes/${slug}.html">
      <img src="assets/img/${slug}-poster.jpg" width="720" height="1280" alt="" loading="lazy">
      <span>${esc(title)}</span>
    </a></li>
`;
const soonCard = '    <li><div class="card soon">';
if (home.includes(soonCard)) writeFileSync(join(ROOT, 'index.html'), home.replace(soonCard, () => card + soonCard));
else console.error('Warning: could not find the "soon" card in index.html; add the episode card by hand.');

writeFileSync(join(ROOT, 'episodes', `${slug}.html`), html);
console.log(`Created episodes/${slug}.html and added its card to index.html\nNext: node scripts/build-sitemap.mjs`);
