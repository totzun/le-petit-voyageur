# The Little Traveler Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an English, mobile-first static site "The Little Traveler" with a home page and one page per painting episode, starting with the "spring" episode.

**Architecture:** Plain HTML/CSS (no framework, no build step, no database). Every page shares `assets/css/style.css`. Episode pages are copies of `episodes/_template.html`; a small script creates a new one. A Node test file (`node:test`, Playwright for layout) checks structure, SEO basics, links and weight.

**Tech Stack:** HTML, CSS, a little vanilla JS, Node 22 (`node --test`), Playwright (preinstalled, Chromium), ffmpeg.

**Spec:** `/home/user/petit-voyageur/docs/superpowers/specs/2026-12-09-petit-voyageur-site-design.md`

## Global Constraints
- Public language is English only; the site name is "The Little Traveler"; every page has `<html lang="en">`.
- Mobile first; the vertical video keeps its natural 9:16 ratio (source 1080x1920).
- Mood: soft, quiet, poetic, painterly (muted blue-grey sky, spring green, off-white; red scarf `#b8473f` as the only accent).
- Static only: no framework, no database, no build step, no external scripts.
- Source video `/mnt/user-data/uploads/7f1d31ea-ab34-4fbd-9542-c3082ec03fd9/Voyageur_printemps.mp4` is 54 MB: the published video must be under 8 MB.
- Every page has: title, meta description, Open Graph tags, a TikTok follow button and an email signup block.
- Unknown creator content uses the marker `data-todo="<name>"` (names: `tiktok-url`, `painting-credit`, `traveler-story`, `signup-service`, `site-url`). Markers must be visible to the checker and never render as a silent dead link.
- Adding an episode must be possible in minutes: `node scripts/new-episode.mjs <slug> "<title>"`.

## Review Focus
1. Phone at 360 px wide: no horizontal scroll on any page, video fits the viewport width.
2. Video fails to autoplay or load: poster image shown, controls available, video never autoplays with sound.
3. TikTok URL not yet known: the button must not link to `#` or a made-up profile; it shows as disabled "Follow on TikTok (soon)".
4. Email signup service not yet chosen: the form must not pretend to submit; it shows "Signup opens soon".
5. Visitors with reduced-motion setting or screen readers: no animation under `prefers-reduced-motion`, the video has an accessible label and the painting an alt text.

---

### Task 1: Project scaffold and test harness

**Files:**
- Create: `package.json` (`"type": "module"`, script `"test": "node --test tests/"`), `.gitignore` (`node_modules/`), `tests/helpers.mjs`
- Test: `tests/site.test.mjs`

**Interfaces:**
- Produces (`tests/helpers.mjs`): `export const ROOT: string` (repo root absolute path); `export function htmlFiles(): string[]` (all `*.html` under ROOT except `node_modules` and `docs`, absolute paths); `export function read(path: string): string`; `export function todos(): {file: string, name: string}[]` (every `data-todo` marker found).

- [ ] **Step 1:** `cd /home/user/petit-voyageur && git init`, create the three files above and `tests/site.test.mjs` with test `"site has at least one html page"` asserting `htmlFiles().length > 0`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (no html files yet).
- [ ] **Step 3:** Create a minimal `index.html` (`<!doctype html><html lang="en"><title>The Little Traveler</title>`) so the test passes.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit `chore: scaffold project and test harness`.

### Task 2: Video and image assets

**Files:**
- Create: `scripts/make-assets.sh`, `assets/video/spring.mp4`, `assets/img/spring-poster.jpg`, `assets/img/spring-og.jpg`
- Test: `tests/site.test.mjs` (add describe `"assets"`)

**Interfaces:**
- Produces: paths `/assets/video/spring.mp4` (H.264 + AAC, 720x1280, faststart), `/assets/img/spring-poster.jpg` (720x1280), `/assets/img/spring-og.jpg` (1200x630, the traveler and tree cropped around a mid-video frame, for social sharing).

- [ ] **Step 1:** Add tests: `spring.mp4` exists and is < 8 MB; `ffprobe` reports width 720, height 1280, duration within 9.5–10.5 s, has an audio stream; both jpgs exist, are < 400 KB, and `ffprobe` reports their exact sizes above.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (files missing).
- [ ] **Step 3:** Write `scripts/make-assets.sh <source.mp4>` using ffmpeg (`-c:v libx264 -crf 26 -preset slow -vf scale=720:1280 -c:a aac -b:a 96k -movflags +faststart`; poster from frame at 5 s; og image cropped from the same frame). Run it on the source video.
- [ ] **Step 4:** Run `npm test`. Expected: PASS. Look at the three outputs to confirm the traveler is visible in the og image.
- [ ] **Step 5:** Commit `feat: web-sized spring video and images`.

### Task 3: Shared style, episode template and the spring episode

**Files:**
- Create: `assets/css/style.css`, `episodes/_template.html`, `episodes/spring.html`
- Test: `tests/site.test.mjs` (add describe `"episode page"`)

**Interfaces:**
- Consumes: asset paths from Task 2.
- Produces: CSS classes `.site-header`, `.site-footer`, `.episode`, `.episode-video`, `.btn`, `.btn[aria-disabled="true"]`, `.signup`; template placeholders `{{slug}}`, `{{title}}`, `{{description}}` replaced by Task 5's script.
- Episode page structure: header (site name linking to `/`), `<video controls muted playsinline preload="metadata" poster=… aria-label=…>`, `<h1>` episode title, painting credit paragraph marked `data-todo="painting-credit"`, short text about the painting (placeholder sentence about spring, flagged as draft), previous/next links (none yet: shows "More journeys soon"), follow button, signup block, footer.

- [ ] **Step 1:** Add tests on `episodes/spring.html`: `lang="en"`; one `<h1>`; `<title>` ends with "The Little Traveler"; `meta[name=description]` length 50–160; `og:title`, `og:description`, `og:image`, `og:type=video.other` present; the `<video>` has `controls`, `muted`, `playsinline`, a `poster` and an `aria-label`; no `autoplay`; every `href`/`src` pointing to a local file resolves to an existing file; Playwright at 360x640: `document.documentElement.scrollWidth <= 360` and the video's width <= 360.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Write the CSS (mobile first, system serif headings, soft palette from Global Constraints, `@media (prefers-reduced-motion: reduce)` disables transitions), the template and `episodes/spring.html`. The follow button is `<a class="btn" aria-disabled="true" data-todo="tiktok-url">Follow on TikTok (soon)</a>` without `href`; the signup block is a disabled message "Signup opens soon" with `data-todo="signup-service"`, no `<form action>`.
- [ ] **Step 4:** Run `npm test`. Expected: PASS. Take a 360x640 screenshot and check it visually.
- [ ] **Step 5:** Commit `feat: episode template and spring episode page`.

### Task 4: Home page

**Files:**
- Modify: `index.html`
- Test: `tests/site.test.mjs` (add describe `"home page"`)

**Interfaces:**
- Consumes: classes from Task 3; `episodes/spring.html`.
- Structure: hero (site name, one-line tagline "A little traveler walking through paintings.", poster of spring as a link to the episode), story block with `data-todo="traveler-story"` containing a short draft story (2–3 sentences, flagged as draft for creator approval), episode grid with one card (poster, title, link) and a "More journeys soon" card, follow button and signup block as in Task 3.

- [ ] **Step 1:** Add tests: same page checks as Task 3 (lang, one `<h1>`, description, og tags, resolvable links); home contains a link to `/episodes/spring.html`; the grid has exactly one episode card plus one "soon" card; no horizontal overflow at 360 px.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Write `index.html`. Factor common page checks into a helper `assertBasicPage(file)` in `tests/helpers.mjs` and reuse it from both describes.
- [ ] **Step 4:** Run `npm test`. Expected: PASS. Screenshot at 360 px and 1280 px and check them visually.
- [ ] **Step 5:** Commit `feat: home page`.

### Task 5: Search visibility and new-episode script

**Files:**
- Create: `scripts/new-episode.mjs`, `scripts/build-sitemap.mjs`, `robots.txt`, `sitemap.xml`
- Modify: `episodes/spring.html`, `index.html` (add JSON-LD)
- Test: `tests/site.test.mjs` (add describe `"search and growth"`)

**Interfaces:**
- `node scripts/new-episode.mjs <slug> "<title>"` copies `episodes/_template.html` to `episodes/<slug>.html`, fills `{{slug}}`, `{{title}}`, `{{description}}`; refuses to overwrite an existing file (exit code 1 and message).
- `node scripts/build-sitemap.mjs` writes `sitemap.xml` listing `/` and every `episodes/*.html` except `_template.html`, using the base URL from `<link rel="canonical">`; while the site URL is unknown it uses `https://example.invalid` marked in the file as `data-todo="site-url"` equivalent comment.

- [ ] **Step 1:** Add tests: running `new-episode.mjs test-episode "Test"` in a temp copy creates a page that passes `assertBasicPage`, and a second run exits non-zero; `sitemap.xml` includes `/` and `spring.html` but not `_template.html`; `robots.txt` references the sitemap; episode page has `application/ld+json` of type `VideoObject` with name, description, thumbnailUrl, duration `PT10S`; home has `WebSite` JSON-LD.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement both scripts and add the JSON-LD blocks.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: seo basics and new-episode script`.

### Task 6: Pending-content report and README

**Files:**
- Create: `scripts/todo-report.mjs`, `README.md`
- Test: `tests/site.test.mjs` (add describe `"pending content"`)

**Interfaces:**
- `node scripts/todo-report.mjs` prints each pending `data-todo` marker with its file and what the creator must supply (`tiktok-url`: TikTok profile link; `painting-credit`: painting title, artist, museum/source; `traveler-story`: approve or rewrite the story; `signup-service`: choose an email form service; `site-url`: final address), exits 0.
- README (English, short): how to preview (`python3 -m http.server`), how to add an episode, how to fill the pending items, how to deploy to any static host.

- [ ] **Step 1:** Add tests: the report output contains all five marker names for the current site; no `href="#"` and no `TODO`/`lorem` text anywhere in html files outside `data-todo` markers.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement the script and README.
- [ ] **Step 4:** Run `npm test`, then run the preview server and take final screenshots of home and spring at 360 px. Expected: all tests pass and the pages look right.
- [ ] **Step 5:** Commit `docs: pending content report and readme`.

---

## Self-review notes
- Spec coverage: home (Task 4), episode pages with video, credit, text, prev/next (Task 3), follow and signup on every page (3, 4), fast new episodes (5), English only (Global Constraints, tested via `lang`), mood (Task 3 CSS), compressed video (2), SEO (5), content only the creator can supply (markers, Task 6). Non-goals: nothing builds immersive, shop, accounts or French.
- Review Focus coverage: 1 in Tasks 3/4 (360 px overflow), 2 in Task 3 (`muted`, no `autoplay`, poster), 3 and 4 in Tasks 3 and 6 (no `href="#"`, no `<form action>`), 5 in Task 3 (`aria-label`, reduced-motion CSS).
- Unknowns left to the creator are explicit markers, not guesses.
