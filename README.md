# The Little Traveler

A small static website for the "Little Traveler" TikTok videos: a home page and one page per painting episode. Plain HTML and CSS, no build step.

## Prerequisites

- Node 22 or newer, Python 3, and `ffmpeg` (with `ffprobe`).
- For the tests: `npm install` then `npx playwright install chromium`.

## Preview

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/ in a browser.

## Add an episode

1. Make the web video and images from your original file:
   `scripts/make-assets.sh path/to/video.mp4 my-slug`
2. Create the page:
   `node scripts/new-episode.mjs my-slug "Episode title" "One or two sentences about it."`
   This also adds its card to the home page and links it with the previous episode.
3. Update the sitemap: `node scripts/build-sitemap.mjs`
4. Check everything: `npm test`

## What is still missing

```bash
node scripts/todo-report.mjs
```

lists every placeholder (TikTok link, painting credits, the traveler's story, the email service, the final address) and where it is.
Until the final address is known, pages use `example.invalid`; replace it in every page once the site is online, then rebuild the sitemap.

## Publish

Upload the whole folder to any static host (GitHub Pages, Netlify, Cloudflare Pages...). All links are relative, so it also works in a sub-folder.
