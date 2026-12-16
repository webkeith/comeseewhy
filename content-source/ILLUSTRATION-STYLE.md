# Come See Why illustration style

Hand-authored SVG illustrations that replace stock photography. They must feel like one family, and like the homepage's Three.js dawn landscape.

## Look
- Layered, softly graded vector scenes, like cut paper: 4 to 8 depth layers with atmospheric perspective (farther layers lighter, hazier and lower in contrast).
- Calm, hopeful, early-morning light. A warm light source (sun, window, lamp) drawn with a `radialGradient` glow.
- Gentle linear gradients on large shapes. Organic, slightly irregular curves; no hard geometric clip-art look.
- Optional subtle paper grain: one `feTurbulence` filter at very low opacity (≤ 0.06) over the whole image.
- Clear focal subject taken from the brief, placed off-centre with quiet negative space on one side (text may sit beside it).

## Palette (use only these, plus tints/opacity of them)
| Name | Hex |
| --- | --- |
| ivory | #f7f2e8 |
| cream | #fbf8f2 |
| sand | #f3e4cb |
| butter | #f6edd5 |
| oat | #f5eee1 |
| mist | #e7edf3 |
| sage tint | #e8efe7 |
| sage mid | #a3ad97 |
| green light | #5d7b66 |
| green | #3b634d |
| navy | #142238 |
| navy light | #1f3150 |
| terracotta | #ad572b |
| terracotta light | #c98a63 |
| gold | #c99a45 |
| gold light | #e0b866 |
| sun core | #fff4dc |

## People and objects
- People are simple rounded silhouettes or flat shapes with no facial features, seen from behind or in profile. Hands are simple rounded shapes.
- Books are plain: no letters, no titles, no symbols on covers. Pages may show soft grey lines suggesting text.
- Never draw Jesus, halos, glowing figures, crowds of faces, or any readable text, letters, numbers or logos.
- A plain wooden cross or an empty tomb is fine when the brief asks for it.

## Technical rules
- Root: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="…" width="…" height="…" preserveAspectRatio="xMidYMid slice" role="img">` with the viewBox given in the batch file (hero 1600×1200, card 1600×1000).
- Include `<title>` with a one-sentence plain description (used as fallback alt text).
- Self-contained: no external images, fonts, scripts, `<foreignObject>`, `<style>` imports or event attributes.
- Keep each file under 60 KB. Round coordinates to whole numbers or one decimal.
- Fill the entire canvas (a background rect or sky gradient behind everything).
