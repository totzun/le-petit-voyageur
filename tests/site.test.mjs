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
