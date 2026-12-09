# The Little Traveler (Le Petit Voyageur) — website design

Date: 2026-12-09 · Status: approved

## Intent and why
The creator makes short vertical TikTok videos about "Le Petit Voyageur", a small hooded traveler with a red scarf who walks through famous paintings. One video exists so far ("Voyageur_printemps": 10 s, 1080x1920, a blossoming tree, caption "spring always comes back."). Goal: help the videos break through. A site cannot make TikTok push a video, but it can (1) keep people who liked a video, (2) be found on Google through painting names, (3) build an audience the creator owns (email list).

## Goals
- A home page that presents the traveler and the episodes.
- One page per painting/episode: the video, painting title, artist, a short text about the painting, link to the next/previous episode.
- Follow-on-TikTok button and email signup on every page.
- Adding a new episode takes minutes (copy a page, change the content).
- Public language: English only, including the name: the site is called "The Little Traveler" (creator's decision: international reach, French may come later).
- Mood matches the video: soft, quiet, poetic, painterly.

## Non-goals
- No immersive scroll-through experience (approach C), possibly later on the home page.
- No shop, comments, accounts or blog for now.
- No French version for now.

## Anti-goals (failure even if it works)
- A site that looks empty or abandoned with one episode.
- Slow pages (heavy video) or pages that look generic and lose the traveler's charm.

## Approaches considered
- A. Single page: fastest, but cannot rank per painting.
- **B. Episode-based site (chosen by the creator):** best for Google and grows with each video.
- C. Immersive scroll: memorable but heavier, weaker for Google, harder to extend.

## Decisions (my calls unless marked)
- Plain static site (HTML/CSS, a little JS), no framework, no database: fast, free to host, easy to extend. *(my call)*
- Mobile first, since visitors arrive from TikTok on phones; vertical video shown at its natural 9:16. *(my call)*
- Video: compress the 54 MB file to a few MB (H.264, 1080 wide or less) with a poster image, or embed the TikTok post. *(my call; compress by default)*
- Each episode page carries proper SEO basics: title, description, social-share image, structured data. *(my call)*
- Email signup: needs an outside form service; the form will be wired to one the creator picks later. Until then the button is present but clearly marked. *(my call)*
- Hosting: decided at the end; any static host works.

## Content only the creator can supply
- TikTok handle/link.
- Name of the painting, artist and museum/source in "printemps" (needed for the episode page and for crediting; I will only use public-domain images/credits I can state correctly).
- The traveler's short story (2–3 sentences) for the home page, or I draft one for approval.

## Left to the builder
Exact colors/typography within the soft painterly mood, layout details, file structure, image optimization.

## Size
Small project: about 3 pages built from one template (home, episode "printemps", about/follow section on home).
