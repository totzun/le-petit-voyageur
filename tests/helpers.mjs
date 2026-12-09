import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', 'docs', '.git', '.superpowers']);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

export function htmlFiles() {
  return walk(ROOT).filter((f) => f.endsWith('.html'));
}

export function read(path) {
  return readFileSync(path, 'utf8');
}

export function todos() {
  const found = [];
  for (const file of htmlFiles()) {
    for (const m of read(file).matchAll(/data-todo="([^"]+)"/g)) {
      found.push({ file, name: m[1] });
    }
  }
  return found;
}

import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.xml': 'application/xml', '.txt': 'text/plain' };

/** Serves ROOT over http on a free port. Returns { url, close }. */
export async function startServer() {
  const server = createServer((req, res) => {
    const path = join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!existsSync(path) || statSync(path).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' });
    res.end(readFileSync(path));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((r) => server.close(r)) };
}

export function playwright() {
  return createRequire(import.meta.url)('playwright');
}

function attr(html, re) { const m = html.match(re); return m ? m[1] : null; }

/** Checks every page must satisfy: language, title, description, og tags, one h1, no dead links. */
export function assertBasicPage(file) {
  const html = read(file);
  assert.match(html, /<html[^>]*\slang="en"/, `${file}: lang="en"`);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${file}: exactly one h1`);
  assert.match(attr(html, /<title>([^<]*)<\/title>/) || '', /The Little Traveler/, `${file}: title`);
  const desc = attr(html, /<meta name="description" content="([^"]*)"/);
  assert.ok(desc && desc.length >= 50 && desc.length <= 160, `${file}: description length ${desc && desc.length}`);
  for (const p of ['og:title', 'og:description', 'og:image', 'og:type']) {
    assert.ok(attr(html, new RegExp(`<meta property="${p}" content="([^"]+)"`)), `${file}: ${p}`);
  }
  assert.doesNotMatch(html, /href="#"/, `${file}: dead href="#"`);
  for (const m of html.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) {
    const link = m[1];
    if (/^(https?:|mailto:|data:)/.test(link) || link.startsWith('#')) continue;
    const target = resolve(dirname(file), link.split('#')[0]);
    assert.ok(existsSync(target), `${file}: broken link ${link}`);
  }
}

/** TikTok button and signup must be honest at every stage: disabled placeholder, or a real link. */
export function assertHonestPlaceholders(html, label = 'page') {
  const pending = html.match(/<a[^>]*data-todo="tiktok-url"[^>]*>/)?.[0];
  if (pending) {
    assert.doesNotMatch(pending, /\shref=/, `${label}: pending TikTok button must not link anywhere`);
    assert.match(pending, /aria-disabled="true"/, `${label}: pending TikTok button must be aria-disabled`);
    assert.match(html, /Follow on TikTok \(soon\)/, `${label}: pending TikTok button must say (soon)`);
  } else {
    assert.match(html, /<a[^>]*\shref="https:\/\/(www\.)?tiktok\.com\/[^"]+"/, `${label}: TikTok link must be a real tiktok.com address`);
  }
  if (/data-todo="signup-service"/.test(html)) {
    assert.match(html, /Signup opens soon/, `${label}: pending signup must say it opens soon`);
    assert.doesNotMatch(html, /<form[^>]*action=/, `${label}: pending signup must not have a form action`);
  }
}

/** Home grid: at least one episode card whose target exists in the grid, exactly one "soon" card. */
export function assertHomeGrid(html) {
  assert.ok((html.match(/class="card"/g) || []).length >= 1, 'no episode card');
  assert.equal((html.match(/class="card soon"/g) || []).length, 1, 'expected exactly one "soon" card');
  assert.match(html, /More journeys soon/);
}
