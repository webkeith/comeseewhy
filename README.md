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
    SiteHeader, SiteFooter, Hero, QuickPaths, SectionHeader, Button, SmartLink, Icon,
    VisitorPaths, HopeSection, TopicLinks, TruthSection, MeetJesus,
    LumenAndTestimonies, ArticleCards, ClosingInvitation
    hero-scene/
      HeroScene.tsx          client loader: idle + dynamic import, reduced-motion/WebGL/Save-Data gates
      HeroFallbackArt.tsx    static SVG of the same landscape (SSR, always rendered underneath)
      scene/
        createDawnScene.ts   renderer, camera, loop, pause/resume, dispose
        skyEnvironment.ts    sky gradient
        sunGlow.ts           rising sun + halo
        ridgeTerrain.ts      4 layered ridgelines with sun rim-light
        driftingMotes.ts     sparse light motes
        ridgeProfile.ts      shared ridge math (used by both WebGL and SVG)
        palette.ts           scene colours
        qualityProfile.ts    device tiers
```

## Hero scene

A quiet dawn: layered hills in the brand palette, a sun that rises over ~22 s then holds, warm light catching the ridge tops near it, and a few motes of light. It reflects the site's "Hope in the risen Jesus" message and its existing sunrise imagery. It is atmosphere only — all text, nav and CTAs are normal HTML.

- Loaded after `window.load` + idle via `import()`; three.js is not in the initial bundle.
- 6 draw calls, no textures, no depth buffer. DPR capped (1.25 low tier / 1.75 standard); 24–30 fps, dropping to 20 fps once the sunrise finishes.
- Pauses when offscreen (IntersectionObserver) or the tab is hidden.
- `prefers-reduced-motion`, Save-Data, missing WebGL or context loss → static SVG only.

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

## Homepage scroll story (Three.js)

`src/components/dawn-story/` adds a pinned, scroll-driven scene between the hero and the visitor paths. The three chapters use the site's own lines — **Find hope. / Explore truth. / Meet Jesus.** — and as you scroll the scene moves from night to sunrise: stars fade, the sun rises, the hills settle and a path of light reaches toward the sun.

| File | Element |
| --- | --- |
| `DawnStory.tsx` | Section, sticky stage, chapter cards, scroll progress, lazy loader |
| `scene/createStoryScene.ts` | Renderer, camera, render-on-demand loop, pause offscreen/hidden tab, dispose |
| `scene/storyTimeline.ts` | Maps scroll progress to night, dawn, stars, sun position, hill lift, light path, motes |
| `scene/starField.ts` | Twinkling stars that fade with dawn |
| `scene/lightPath.ts` | Tapered path of light drawn toward the sun in chapter 3 |
| reused from `hero-scene/scene/` | `skyEnvironment`, `sunGlow`, `ridgeTerrain`, `driftingMotes`, `qualityProfile` |

It only renders when the scroll position changes (plus a slow idle tick for stars and motes), loads after the section is within one screen, and falls back to the static SVG landscape with stacked chapters for reduced motion, Save-Data or no WebGL.

## Illustrations

`public/images/generated/*.webp` are the supplied generated photos (the earlier Fable vector illustrations are kept in `content-source/illustrations-svg/`), one for every prompt in `IMAGE-PROMPTS.md`, following `content-source/ILLUSTRATION-STYLE.md`. `npm run content:normalize` picks up any file in that folder whose name matches a slot (`.webp`, `.jpg`, `.png`, `.avif` or `.svg`), so a photo you generate later simply replaces the SVG of the same name (delete the `.svg`, or the first match wins in that extension order: webp, jpg, jpeg, png, avif, svg).

## Homepage hero: the lit book (Three.js)

`src/components/book-hero/` is the homepage hero: an open book lit by one lamp on a deep navy ground, a magnifying lens over the page, and a margin note (in `Hero.tsx`) listing the three marked words with their explanations and links.

| File | Element |
| --- | --- |
| `BookStage.tsx` | HTML paper fallback, canvas, word buttons over the marked words, lazy loader |
| `scene/createBookScene.ts` | Renderer, camera, 30 fps loop, pointer tilt, pause offscreen, anchor projection |
| `scene/bookCover.ts` | Leather cover board with bevelled, rounded corners, grain, worn edges, gilt border; endpaper |
| `scene/pageBlock.ts` | Stacked page block that follows the page curve, with striped page-edge texture and fanned fore-edge |
| `scene/pageSurface.ts` | Curved page sheets (top pages plus two loose sheets per side), corner curl and sag |
| `scene/paperTexture.ts` | Aged paper: fibre grain, foxing, darkened edges, gutter shadow, bump map, ink speckle |
| `scene/pageTexture.ts` | Page artwork: site copy in Fraunces, hand-drawn gold underlines, watercolour hills |
| `scene/ribbonMarker.ts` | Terracotta ribbon marker lying in the gutter and trailing over the edge |
| `scene/tableShadow.ts` | Shadow catcher for the lamp's cast shadow plus a soft contact shadow |
| `scene/readingLight.ts` | Warm shadow-casting lamp, sky/ground ambient, cool fill |
| `scene/bookLayout.ts` | Page size, curve and anchor maths shared by the above |

Copy and callouts live in `bookHero` in `src/content/site.ts`; wrap a word as `{A}word` to underline it and attach callout A. Without WebGL (or with Save-Data) the HTML paper page shows instead with the same marked words and the same margin note. With reduced motion the lens jumps between words instead of gliding.

### Magnifier and glossary words

- `scene/magnifierLens.ts` renders the same scene a second time through a cropped view of the same camera (`setViewOffset`) into a render target, then draws it as a circular lens (thin antique-gold rim, soft glint, slight edge refraction). Because it is the same camera and page, the magnified text stays registered to the page under the pointer.
- Page textures are drawn at 2048×2868 so text stays crisp inside the lens.
- The scene renders on demand only: on load, resize, and while the lens is moving.
- The underlined words are real `<button>`s positioned over the page. Hover or focus shows the matching callout and leader line; click pins it; Escape or a click elsewhere releases it.

**Testing.** Desktop: the lens rests on "hope" with its note open. Move the mouse over the book and the lens follows; hover "hope", "questions" or "Jesus" to open that note, click to pin it, press Escape to release, and Tab through the three words to watch the lens travel to each. Touch: there is no following lens; tap a marked word and the lens settles on it and its note opens under the book. Reduced motion: the lens jumps. No WebGL or Save-Data: a flat paper page with the same words and note.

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

`src/components/manuscript-hero/` is the current homepage hero (rendered from `src/app/page.tsx`). The earlier lens hero is still in `src/components/Hero.tsx` and `book-hero/`, unused.

| File | Purpose |
|---|---|
| `ManuscriptHero.tsx` | Layout, scroll-driven zoom, page turning (click a page, or the keyboard-only Previous / Next passage buttons), mobile passage and card deck, and the CSS book used as the fallback and click target |
| `ManuscriptHero.module.css` | Navy radial backdrop, text scrim, fallback CSS table and beam, cards, motion |
| `manuscriptContent.ts` | All copy and data: headline, nine spreads (five books, four themes), insights, cross-references, optional audio and intro video |
| `manuscriptFonts.ts` | Self-hosted Cormorant Garamond and Plus Jakarta Sans (hero only) |
| `scene/createManuscriptScene.ts` | Three.js renderer, camera, render loop, page-texture cache, `show` / `turn` / `setZoom` / `dispose` |
| `scene/manuscriptTextures.ts` | Loads the leather, page-edge and parchment images; sRGB and anisotropy; dust sprite |
| `scene/pageCanvasTexture.ts` | Draws the real passage onto the aged parchment for each page |
| `scene/bookShape.ts` | Shared dimensions, spine arch, parchment ripple, hash noise |
| `scene/activePages.ts` | `ActivePage_Left` / `ActivePage_Right`, 48×48 curved sheets |
| `scene/turningPage.ts` | The 48×48 page that bends through a turn |
| `scene/pageBlocks.ts` | `PageBlock_Left` / `PageBlock_Right`, deckled and stained |
| `scene/leatherCover.ts` | `CoverGroup`: boards and spine |
| `scene/oakTabletop.ts` | `OakTabletop`: wide plane with the horizontal oak plank texture, receives the book's shadow |
| `scene/lightBeams.ts` | Three additive light-beam planes along the key light |
| `scene/dustMotes.ts` | Additive gold dust points drifting inside the beam |
| `scene/manuscriptLighting.ts` | Golden key light from the upper left with soft shadows, navy hemisphere fill, reading bounce |

On screens 992px and wider the hero pins under the header for about 80vh of scrolling while the camera moves in on the book; on smaller screens the book zooms as it passes through the viewport. With reduced motion there is no pin and no zoom.

The environment is layered bottom to top: the CSS navy radial backdrop, the transparent WebGL canvas (oak tabletop, book, light beams, dust) spanning the full hero, a left-side scrim for text contrast, then the HTML content. `scene/tableShadowCatcher.ts` is no longer used and can be deleted.

Textures live in `public/textures/manuscript/`. `page-left.webp` and `page-right.webp` are the supplied parchment pages with the generated placeholder text removed and the white surround cut to transparency, so the deckled outline is real. To swap in new art, replace a file and keep its name. Without WebGL, or with Save-Data on, the CSS book shows instead.

To add recorded audio for a passage, set `audio: "/audio/john-1.mp3"` on that spread; without it the browser's built-in speech reads the passage. The "Watch Intro" button appears once `manuscript.introVideo.src` is set to a video file or embed URL. Scripture text is King James Version, typed from memory: check it against a printed or licensed KJV before launch.
