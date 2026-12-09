import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlFiles } from './helpers.mjs';

test('site has at least one html page', () => {
  assert.ok(htmlFiles().length > 0);
});
