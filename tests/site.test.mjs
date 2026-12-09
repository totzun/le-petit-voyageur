import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlFiles } from './helpers.mjs';

test('site has at least one html page', () => {
  assert.ok(htmlFiles().length > 0);
});

import { execFileSync } from 'node:child_process';
import { statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers.mjs';

function probe(file, entries) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', entries, '-of', 'json', file]);
  return JSON.parse(out);
}

test.describe('assets', () => {
  const video = join(ROOT, 'assets/video/spring.mp4');
  const poster = join(ROOT, 'assets/img/spring-poster.jpg');
  const og = join(ROOT, 'assets/img/spring-og.jpg');

  test('spring.mp4 is under 8 MB', () => {
    assert.ok(existsSync(video), 'spring.mp4 missing');
    assert.ok(statSync(video).size < 8 * 1024 * 1024);
  });

  test('spring.mp4 is 720x1280, about 10 s, with audio', () => {
    const info = probe(video, 'stream=codec_type,width,height:format=duration');
    const v = info.streams.find((s) => s.codec_type === 'video');
    assert.equal(v.width, 720);
    assert.equal(v.height, 1280);
    assert.ok(info.streams.some((s) => s.codec_type === 'audio'), 'no audio stream');
    const d = parseFloat(info.format.duration);
    assert.ok(d >= 9.5 && d <= 10.5, `duration ${d}`);
  });

  for (const [name, file, w, h] of [['poster', poster, 720, 1280], ['og image', og, 1200, 630]]) {
    test(`${name} is ${w}x${h} and under 400 KB`, () => {
      assert.ok(existsSync(file), `${file} missing`);
      assert.ok(statSync(file).size < 400 * 1024);
      const s = probe(file, 'stream=width,height').streams[0];
      assert.equal(s.width, w);
      assert.equal(s.height, h);
    });
  }
});

import { assertBasicPage, startServer, playwright, read } from './helpers.mjs';

test.describe('episode page', () => {
  const spring = join(ROOT, 'episodes/spring.html');
  const html = () => read(spring);

  test('spring page passes the basic page checks', () => assertBasicPage(spring));

  test('spring page title ends with the site name and is an episode', () => {
    assert.match(html(), /<title>[^<]+ — The Little Traveler<\/title>/);
    assert.match(html(), /<meta property="og:type" content="video.other"/);
  });

  test('video has controls, muted, playsinline, poster, aria-label and never autoplays', () => {
    const v = html().match(/<video[^>]*>/)?.[0] || '';
    for (const a of ['controls', 'muted', 'playsinline']) assert.match(v, new RegExp(`\\s${a}[\\s>]`), a);
    assert.match(v, /poster="[^"]+"/);
    assert.match(v, /aria-label="[^"]+"/);
    assert.doesNotMatch(html(), /autoplay/);
  });

  test('follow button does not link anywhere until the TikTok URL is known', () => {
    const a = html().match(/<a[^>]*data-todo="tiktok-url"[^>]*>/)?.[0] || '';
    assert.ok(a, 'follow button with data-todo="tiktok-url" missing');
    assert.doesNotMatch(a, /\shref=/);
    assert.match(a, /aria-disabled="true"/);
    assert.match(html(), /Follow on TikTok \(soon\)/);
  });

  test('signup block says it opens soon and has no form action', () => {
    assert.match(html(), /data-todo="signup-service"/);
    assert.match(html(), /Signup opens soon/);
    assert.doesNotMatch(html(), /<form[^>]*action=/);
  });

  test('stylesheet respects prefers-reduced-motion', () => {
    assert.match(read(join(ROOT, 'assets/css/style.css')), /prefers-reduced-motion:\s*reduce/);
  });

  test('template has the three placeholders', () => {
    const t = read(join(ROOT, 'episodes/_template.html'));
    for (const p of ['{{slug}}', '{{title}}', '{{description}}']) assert.ok(t.includes(p), p);
  });

  test('no horizontal scroll at 360 px and the video fits the screen', async () => {
    const srv = await startServer();
    const browser = await playwright().chromium.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 360, height: 640 } });
      await page.goto(`${srv.url}/episodes/spring.html`);
      const m = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        video: document.querySelector('video').getBoundingClientRect().width,
      }));
      assert.ok(m.scroll <= 360, `scrollWidth ${m.scroll}`);
      assert.ok(m.video <= 360, `video width ${m.video}`);
    } finally { await browser.close(); await srv.close(); }
  });
});

test.describe('home page', () => {
  const home = join(ROOT, 'index.html');
  const html = () => read(home);

  test('home passes the basic page checks', () => assertBasicPage(home));

  test('home shows the tagline and a draft story flagged for the creator', () => {
    assert.match(html(), /A little traveler walking through paintings\./);
    assert.match(html(), /data-todo="traveler-story"/);
  });

  test('home links to the spring episode', () => {
    assert.match(html(), /href="episodes\/spring\.html"/);
  });

  test('grid has exactly one episode card and one "soon" card', () => {
    assert.equal((html().match(/class="card"/g) || []).length, 1);
    assert.equal((html().match(/class="card soon"/g) || []).length, 1);
    assert.match(html(), /More journeys soon/);
  });

  test('home follow button and signup are honest placeholders', () => {
    const a = html().match(/<a[^>]*data-todo="tiktok-url"[^>]*>/)?.[0] || '';
    assert.ok(a, 'follow button missing');
    assert.doesNotMatch(a, /\shref=/);
    assert.match(html(), /Signup opens soon/);
    assert.doesNotMatch(html(), /<form[^>]*action=/);
  });

  for (const width of [360, 1280]) {
    test(`no horizontal scroll at ${width} px`, async () => {
      const srv = await startServer();
      const browser = await playwright().chromium.launch();
      try {
        const page = await browser.newPage({ viewport: { width, height: 800 } });
        await page.goto(`${srv.url}/index.html`);
        const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.ok(scroll <= width, `scrollWidth ${scroll}`);
      } finally { await browser.close(); await srv.close(); }
    });
  }
});
