# Come See Why — Design System (v2)

Source: UI/UX Pro Max (`--design-system`, dials variance 4 · motion 3 · density 3) + Modern Web Guidance, reconciled with the brand brief.

## Direction
- Product type: Church / Religious Organization → **Accessible & Ethical + Soft UI Evolution**, secondary **Minimalism**; texture cues from **Nature Distilled** (warm earth tones, faint grain).
- Overrides of tool output: purple palette → brand palette; Inter/Playfair → Fraunces/Work Sans (brief); testimonial-carousel pattern → transparency pattern (no published testimonies exist).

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
