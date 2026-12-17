# Come See Why — Design System (v3, Soft UI + calming tints)

Source: UI/UX Pro Max (`--design-system`, dials variance 4 · motion 3 · density 3) + Modern Web Guidance, reconciled with the brand brief.

## Direction
- Product type: Church / Religious Organization → **Accessible & Ethical + Soft UI Evolution**, secondary **Minimalism**; texture cues from **Nature Distilled** (warm earth tones, faint grain).
- Overrides of tool output: purple palette → brand palette; Inter/Playfair → Fraunces/Work Sans (brief); testimonial-carousel pattern → transparency pattern (no published testimonies exist).

## v3 calming tints (brand colours stay as ink/accents)
| Tint | Hex | Used for | Navy text | Muted text |
| --- | --- | --- | --- | --- |
| cream | `#fbf8f2` | raised cards | 15.1:1 | 7.2:1 |
| sage | `#e8efe7` | Hope section, hope chips | 13.6:1 | 6.5:1 |
| mist | `#e7edf3` | Learn section | 13.5:1 | 6.5:1 |
| oat | `#f5eee1` | Gospel section | 13.8:1 | 6.6:1 |
| blush | `#f6e7de` | Testimonies section | 13.2:1 | 6.4:1 |
| butter | `#f6edd5` | step numbers, status pills | 13.7:1 | 6.6:1 |

Soft UI Evolution: multi-layer soft shadows with a 1px inner highlight (`--shadow-1/2`), inset wells (`--shadow-inset`) for icons and step numbers, radius 14 / 22px, 200–300ms transitions, cards lift 3px on hover (off for reduced motion).

## Tokens (`src/app/globals.css`, `@layer tokens`)
| Role | Value | Contrast |
| --- | --- | --- |
| background | ivory `#f7f2e8` | — |
| heading / primary | navy `#142238` | 14.3:1 on ivory |
| text | charcoal `#25282a` | 13.3:1 |
| text-muted | slate `#4f5458` | 6.9:1 |
| accent (large text) | terracotta `#ad572b` | 4.5:1 |
| accent-text (small) | `#9a4a22` | 5.6:1 |
| support | green `#3b634d` | 6.1:1 |
| highlight on navy | gold `#e0b866` / `#c99a45` | 8.5 / 6.2:1 |

Surfaces alternate: ivory → white → sage `#edf0ea` → white → navy → sand `#f3e4cb` → ivory.
Radius 10 / 16 / 24 / pill. Shadows: `--shadow-1` rest, `--shadow-2` hover. Motion: 160ms / 240ms, ease-out; transform + opacity only.

## Rules applied
- Touch targets ≥ 44px; 3px focus ring; `focus-not-obscured` via `scroll-padding-top`.
- One primary CTA per section; descriptive link text; stretched-link cards with `:has(:focus-visible)` ring.
- Icons: Lucide, decorative (`aria-hidden`) beside visible text.
- Status shown by icon + text, never colour alone.
- `forced-colors` adjustments on buttons, chips, cards.

## Modern Web Guidance patterns
- **navbar**: single `<nav>`; `popover="auto"` list when collapsed, inline when the row fits (ResizeObserver measurement, no hard breakpoint).
- **state-aware-sticky-headers**: `container-type: scroll-state` + `@container scroll-state(stuck: top)`; plain sticky elsewhere.
- **scroll-entry-exit-effects**: `.reveal` uses `animation-timeline: view()` inside `@supports` + `prefers-reduced-motion: no-preference`; decorative, so no JS fallback.
- **search-hidden-content**: extra hope topics in native `<details>` (find-in-page works).
- **optimize-image-priority**: no image is the LCP (hero headline is text); all content images lazy-load.

## Refinement pass (Impeccable polish)
- No kicker labels above headings; headings carry the section on their own. The label text stays in `site.ts` / `pages.json`.
- No decorative numbering: story chapters use dots; numbers stay only where order matters (Gospel steps, reading plan).
- No one-sided accent bars: Scripture quotes are butter-tinted with a full gold hairline; text cards use an oat tint.
- One authored motion moment (the scroll-driven dawn story). Blanket per-section fade-ins removed.
- No decorative blur: only the sticky header keeps backdrop blur.
- Homepage "Start with what brought you here" is a ruled list beside a sticky heading, not a second card grid.
- Browser surfaces themed: selection, caret, accent colour, scrollbar, underline offset.

## Homepage hero (interactive manuscript)
Midnight navy (`#0E1B2B`) with a dark wood table along the bottom third and a warm glow behind the book. The hero uses the site's own fonts: Work Sans for the tracked uppercase headline, body and buttons, and Fraunces italic for the questions and closing line. Cormorant Garamond is used only for the text on the book's pages. Antique gold (`#E6B85C`) for the primary button, active tab, ribbons and hotspot rings; dark glass pills with a gold hairline for badges and controls. The book is a Three.js model built from the supplied textures (aged parchment pages, deckled page blocks, distressed leather) under a warm key light with a navy fill, sitting on a 3D oak tabletop that fills the whole hero, with irregular plank seams, a dark vignette at the edges and behind the text, and soft light beams and dust from the upper left; a CSS book on dark wood is the fallback, shown only when WebGL fails or Save-Data is on (nothing stands in while the scene loads; it fades in when ready). A brass oil lamp sits beside the book and can be clicked to switch on and off. The copy is the live homepage's hero text. The hero pins while scrolling and the camera moves in on the book; clicking a page turns it. There are no hotspots, ribbons, scrubber or zoom button. Under 992px the hotspots become a swipeable card deck and the passage is repeated in readable type below the book.

## Brand guideline (applied)
Palette: Midnight Navy `#142238`, Warm Ivory `#F7F2E8`, Burnished Gold `#C99A45`, Terracotta `#B65F46`, Muted Sage `#738271`, Charcoal `#25282A`. These are the values of `--navy-900`, `--ivory`, `--gold-500`, `--terracotta-500`, `--sage-500` and `--charcoal` in `globals.css`. Sage at `#738271` is for fills and rules; text and links on ivory use the deeper `--green-600` (`#4F5F4D`) so they pass contrast. The wordmark is uppercase, widely tracked sans in navy. The tagline "Find hope. Explore truth. Meet Jesus." is set in tracked uppercase sans with "Meet Jesus." in gold. Not yet applied: the CSW monogram (needs the logo files) and the guideline's display typeface (it is not named in the guideline; the hero headline and header wordmark use Work Sans).

## Type hierarchy

Headings use Fraunces 600 in Midnight Navy `#142238` (Warm Ivory on dark surfaces), including the hero headline. `--font-heading` points at `--font-serif` (Fraunces), which also sets italic Scripture, quotes and prayers. Work Sans is the body, UI and wordmark face. One scale in `globals.css`, set on the elements so every page gets it:

| Level | Token | Size (390px → 1344px+) | Line height | Tracking |
|---|---|---|---|---|
| h1 | `--text-h1` | 2.125rem → 3.5rem | 1.08 | -0.022em |
| h2 | `--text-h2` | 1.625rem → 2.375rem | 1.14 | -0.018em |
| h3 | `--text-h3` | 1.25rem → 1.5rem | 1.25 | -0.01em |
| h4 | `--text-h4` | 1.125rem | 1.3 | -0.005em |
| h5 | `--text-h5` | 1rem | 1.35 | 0 |
| h6 | `--text-h6` | 0.875rem | 1.4 | 0.01em |

Sizes are rem-based `clamp()` values (max under 2.5x min, so text still scales with browser zoom), line heights are unitless, and headings use `text-wrap: balance`. Headings stay in sentence case; the tracked uppercase is reserved for the hero tagline and the wordmark. Components take the tokens instead of setting their own heading sizes.
