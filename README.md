# Come See Why — Next.js homepage redesign

Next.js 16 (App Router) + TypeScript + Three.js 0.187 + lucide-react icons. No CSS framework; CSS Modules over layered design tokens in `src/app/globals.css`. Design decisions: see `DESIGN.md`.

## Run (PowerShell)

```powershell
cd comeseewhy
Copy-Item .env.example .env.local
npm install
npm run dev          # http://localhost:3000
npm run build; npm run start   # production check
npm run typecheck
```

Requires Node 20.9+.

## Environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_LEGACY_SITE_URL` | Routes not built here (`/hope`, `/learn`, `/gospel`…) link to the live Webflow site. Set to empty once pages are migrated, and add each migrated path to `MIGRATED_ROUTES` in `src/lib/links.ts`. |
| `NEXT_PUBLIC_SITE_URL` | Canonical/OG base URL. |

## Structure

```
src/
  app/            layout.tsx (fonts, metadata, header/footer), page.tsx, globals.css, opengraph-image.tsx
  content/site.ts all copy, links, cards and image URLs (single source of truth)
  lib/links.ts    legacy-route resolver
  fonts/          self-hosted Fraunces + Work Sans (OFL), loaded via next/font/local
  components/
    SiteHeader, SiteFooter, SectionHeader, Button, SmartLink, Icon,
    VisitorPaths, HopeSection, TopicLinks, TruthSection, MeetJesus,
    LumenAndTestimonies, ArticleCards, ClosingInvitation
    manuscript-hero/         homepage hero (see "Homepage hero: interactive manuscript")
    family/, page/           subpage layouts and blocks
```

## Images

All imagery is the existing Webflow CDN assets (`cdn.prod.website-files.com`, allowed in `next.config.ts`). Move them to `/public` or your own CDN before the Webflow site is retired.

## Subpages (crawled content)

All 94 subpages from `https://www.comeseewhy.com/sitemap.xml` are built statically through `src/app/[...slug]/page.tsx`:

| Family | Routes | Template |
| --- | --- | --- |
| Learn articles | `/learn/*` (55) | Tinted hero + sticky "On this page" TOC + article + "Keep exploring" |
| Hope topics | `/hope/*` (24) | Same article template, sage tint |
| Blog posts | `/blogs/*` (3) | Same article template, blush tint |
| Hubs and pages | `/start`, `/hope`, `/learn`, `/gospel`, `/follow-jesus`, `/lumen`, `/resources`, `/testimonials`, `/one-more-light`, `/blog`, `/lumen-privacy`, `/how-lumen-works` | Hero + alternating soft bands |

Content pipeline:

1. `content-source/comeseewhy-crawl.json` is the raw crawl (headings, paragraphs, lists, Scripture quotes, cards, buttons, images, JSON-LD).
2. `npm run content:normalize` cleans it into `src/content/pages.json` and `src/content/routes.json` (both committed).
3. To refresh from the live site: open https://www.comeseewhy.com in a browser, paste `scripts/crawl-in-browser.js` into the DevTools console, move the downloaded `comeseewhy-crawl.json` into `content-source/`, then run `npm run content:normalize` and `npm run build`.

Internal links to any crawled route now stay inside this app; anything else falls back to `NEXT_PUBLIC_LEGACY_SITE_URL`. `/sitemap.xml` and `/robots.txt` are generated, and each page keeps its original title, description and JSON-LD.

`/lumen` is rendered as a static status page (the live page embeds the in-development chat UI, which is not ported).

## Navigation and images

- `src/content/megaMenu.ts` defines the mega menu. Learn columns come from `src/content/clusters.json`, which `npm run content:normalize` builds from the five Learn hub pages.
- `content-source/image-plan.mjs` holds the image decisions: which cards use icons, which photos are replaced, and the prompt subject for every article.
- `IMAGE-PROMPTS.md` lists all 88 prompts with the exact file path to save each image to (`public/images/generated/...webp`). Add images, run `npm run content:normalize`, then `npm run build`.
- `SITE-REVIEW.md` records the image, card and section review.

## Illustrations

`public/images/generated/*.webp` are the supplied generated photos (the earlier Fable vector illustrations are kept in `content-source/illustrations-svg/`), one for every prompt in `IMAGE-PROMPTS.md`, following `content-source/ILLUSTRATION-STYLE.md`. `npm run content:normalize` picks up any file in that folder whose name matches a slot (`.webp`, `.jpg`, `.png`, `.avif` or `.svg`), so a photo you generate later simply replaces the SVG of the same name (delete the `.svg`, or the first match wins in that extension order: webp, jpg, jpeg, png, avif, svg).

## Subpage families (in review)

Seven representative routes use new family layouts from `src/components/family/`; every other route still uses the previous `PageHero` + `ArticleLayout`/`PageBands` templates until the direction is approved. The route-to-layout map is `src/lib/layouts.ts`.

| Family | Representative | Layout |
|---|---|---|
| Hope topic | `/hope/anxiety` | `layouts/HopeTopicLayout.tsx` |
| Learn article | `/learn/empty-tomb` | `layouts/LearnArticleLayout.tsx` |
| Guided sequence | `/gospel` | `layouts/GospelLayout.tsx` |
| Wayfinding hub | `/hope` | `layouts/HopeHubLayout.tsx` |
| Browse and read | `/resources` | `layouts/ResourcesLayout.tsx` |
| Stories and mission | `/one-more-light` | `layouts/MissionLayout.tsx` |
| Lumen document | `/how-lumen-works` | `layouts/DocumentLayout.tsx` |

Shared pieces: `PageIntro`, `Prose`, `ContentsRail`, `ScriptureSpread`, `SupportNote`, `QuestionList`, `IndexRows`, `SplitSection`, `SectionBody`, `NextStep`. Structure is derived from the crawled blocks at render time (`src/lib/structure.ts`); copy, headings and URLs are unchanged. Structured data (`src/lib/structuredData.ts`): Article and BreadcrumbList on hope and learn articles, BreadcrumbList elsewhere when the crawled graph has none, FAQPage only where the page shows real questions and answers.

## Search indexing (off by default)

The build is set to noindex until launch: every page sends `<meta name="robots" content="noindex, nofollow">` and an `X-Robots-Tag: noindex, nofollow` header, `robots.txt` disallows all crawlers, and `sitemap.xml` is empty. To allow indexing at launch, set `NEXT_PUBLIC_ALLOW_INDEXING=true` in the production environment and rebuild.

## Homepage hero: interactive manuscript

`src/components/manuscript-hero/` is the current homepage hero (rendered from `src/app/page.tsx`).

| File | Purpose |
|---|---|
| `ManuscriptHero.tsx` | Layout, scroll-driven zoom, page turning (click a page, or the keyboard-only Previous / Next passage buttons), mobile passage and card deck, and the CSS book used as the fallback and click target |
| `ManuscriptHero.module.css` | Navy radial backdrop, text scrim, fallback CSS table and beam, cards, motion |
| `manuscriptContent.ts` | Book data: nine spreads (five books, four themes), insights, cross-references, optional audio |
| `manuscriptFonts.ts` | Self-hosted Cormorant Garamond, used only for the text on the book's pages |
| `scene/createManuscriptScene.ts` | Three.js renderer, camera, render loop, page-texture cache, `show` / `turn` / `setZoom` / `dispose` |
| `scene/manuscriptTextures.ts` | Loads the leather, page-edge and parchment images; sRGB and anisotropy; dust sprite |
| `scene/pageCanvasTexture.ts` | Draws the real passage onto the aged parchment for each page |
| `scene/bookShape.ts` | Shared dimensions, spine arch, parchment ripple, hash noise |
| `scene/activePages.ts` | `ActivePage_Left` / `ActivePage_Right`, 48×48 curved sheets |
| `scene/turningPage.ts` | The 48×48 page that bends through a turn |
| `scene/pageBlocks.ts` | `PageBlock_Left` / `PageBlock_Right`, deckled and stained |
| `scene/leatherCover.ts` | `CoverGroup`: boards and spine |
| `scene/oakTabletop.ts` | `OakTabletop`: wide plane with the horizontal oak plank texture, receives the book's shadow |
| `scene/oilLamp.ts` | `OilLamp`: weathered steel hurricane lantern (fuel tank, brass filler cap, burner and wick knob, glass globe with crossed wire guard, two air tubes, perforated chimney, vented hood, hanging ring, bail handle) with flame, glow and a warm point light; `setLevel` drives it on and off |
| `scene/lightBeams.ts` | Three additive light-beam planes along the key light |
| `scene/dustMotes.ts` | Additive gold dust points drifting inside the beam |
| `scene/manuscriptLighting.ts` | Golden key light from the upper left with soft shadows, navy hemisphere fill, reading bounce |

On screens 992px and wider the hero pins under the header for about 80vh of scrolling while the camera moves in on the book; on smaller screens the book zooms as it passes through the viewport. With reduced motion there is no pin and no zoom.

The environment is layered bottom to top: a dark CSS wood backdrop (also the mobile and no-WebGL ground), the WebGL canvas (an oak tabletop that fills the whole hero, the book, light beams, dust), a dark scrim and vignette for text contrast and mood, then the HTML content.

Textures live in `public/textures/manuscript/`. `page-left.webp` and `page-right.webp` are the supplied parchment pages with the generated placeholder text removed and the white surround cut to transparency, so the deckled outline is real. To swap in new art, replace a file and keep its name. While the scene loads only the wood and the copy show, then the canvas fades in and the light warms up. The CSS book appears only if WebGL fails or Save-Data is on. The lamp beside the book is a toggle button ("Lamp") positioned over the 3D lamp: on adds the flame light, off dims the scene but keeps the pages readable.

The hero's headline, intro, questions, body, buttons and closing line come from `hero` in `src/content/site.ts`, which matches the live homepage. To add recorded audio for a passage, set `audio: "/audio/john-1.mp3"` on that spread in `manuscriptContent.ts`; without it the browser's built-in speech reads the passage. The nine passages in the book are verses the site itself quotes (NKJV), copied from the crawled pages in `src/content/pages.json`: the left page shows the verse, the right page shows the page it appears on (title and opening line) and the other verses quoted there. The NKJV credit line the site shows on its Scripture pages is not on the homepage yet.

## Learn, Hope and Gospel page hero (wood wall, Three.js)

Every route under `/learn`, `/hope` and `/gospel` uses `src/components/page/WoodHero.tsx` (server: breadcrumb, title, lead, buttons, the "Come and see · John 1:39" line from `subpageHero.verse`) with `src/components/wood-hero/WoodHeroStage.tsx` (client) for the scene. The scene is built from the supplied assets and loads lazily; while it loads the hero is plain dark, then the canvas fades in.

| File | Role |
|---|---|
| `wood-hero/WoodHeroStage.tsx` | Lazy loader, anchor box the camera frames to, "Lamp" toggle button, fallback switch |
| `scene/createWoodHeroScene.ts` | Renderer, camera framed to the anchor, pointer parallax, loop, dispose |
| `scene/woodHeroTextures.ts` | Loads wall, frame, shelf and the page's picture |
| `scene/timberWall.ts` | `TimberWall`: tiled `public/textures/timber-wall.webp` with a relief map |
| `scene/carvedFrame.ts` | `CarvedFrame`: `frame.webp` on a displaced, cut-out plane (relief from `frame-relief.webp`) over an oak body that casts the shadow |
| `scene/framedPicture.ts` | `FramedPicture`: the page's hero image, cover-cropped to the opening |
| `scene/mantleShelf.ts` | `MantleShelf`: box textured from `shelf.webp` |
| `scene/lanternLighting.ts` | The only light: a warm shadow-casting point light at the lantern, plus a faint night ambient. The picture keeps a low self-glow so it stays visible with the lamp off |
| `scene/wallDust.ts` | `WallDust`: motes drifting in the lamplight |
| reused from `manuscript-hero/scene/` | `oilLamp.ts` (the lantern; clicking it dims the light to 30% and back, it never goes fully dark here) |

Without WebGL, with Save-Data on, or if the scene fails, the hero shows the same composition from the image files (`GildedFrame.tsx`, `shelf.webp`, `hurricane-lantern.webp`).

## Navigation scroll

`<html>` carries `data-scroll-behavior="smooth"`. The site sets `scroll-behavior: smooth` in CSS, and without that attribute Next.js animates the scroll back to the top on every route change, so a new page first appeared at the previous page's scroll position.
