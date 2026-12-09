#!/usr/bin/env node
// Lists every pending data-todo="..." marker in the site's pages and what the creator must supply.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', 'docs', '.git', '.superpowers', 'scripts', 'tests', 'assets']);
const WHAT = {
  'tiktok-url': 'TikTok profile link (turns the disabled "Follow on TikTok (soon)" button into a real link)',
  'painting-credit': 'Painting title, artist and museum/source for each episode',
  'traveler-story': 'Approve or rewrite the 2-3 sentence story of the little traveler on the home page',
  'signup-service': 'Choose an email form service (the "Signup opens soon" box is not connected to anything)',
  'site-url': 'Final web address: replace example.invalid in every page, then run: node scripts/build-sitemap.mjs',
};

function pages(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name) || name.startsWith('_')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) pages(p, out);
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

const found = new Map();
for (const file of pages(ROOT)) {
  for (const m of readFileSync(file, 'utf8').matchAll(/data-todo="([^"]+)"/g)) {
    if (!found.has(m[1])) found.set(m[1], new Set());
    found.get(m[1]).add(relative(ROOT, file));
  }
}

if (found.size === 0) {
  console.log('Nothing pending: every placeholder has been filled in.');
} else {
  console.log(`Pending content (${found.size}):`);
  for (const [name, files] of found) {
    console.log(`\n- ${name}: ${WHAT[name] || 'see the marked element'}\n  in: ${[...files].join(', ')}`);
  }
}
