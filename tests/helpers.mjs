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
