# Site review: images, cards and sections

Reviewed all 94 crawled pages plus the homepage (75 unique images, 14 card groups, every section band).

## Images

| Finding | Where | Action taken |
| --- | --- | --- |
| One stock "worship crowd" photo from a Webflow template is the hero on **82 articles** (all Learn, Hope and Blog pages). It says nothing about the topic. | `/learn/*`, `/hope/*`, `/blogs/*` | Removed from all 79 Learn/Hope articles; a topic-specific prompt is written for each one. Blog posts now use their own existing article photo as the hero. |
| Hope topic icons were 329px green-circle PNGs shown as full-width card photos ("big icons"), and several were mismatched: one heart icon for Church Hurt, Guilt, Loss and Grief; a ring for Betrayal; a shield for Fear of Death. | `/hope` (24 cards) | Replaced with content-specific Lucide icons in small tinted badges, for example Waves for Anxiety, Flower for Grief, Unlink for Betrayal, Sunrise for Fear of Death. |
| Resources icons came in two clashing styles (olive circles and bright blue, purple, teal and orange circles) at 140px. | `/resources` (9 cards) | Replaced with one Lucide icon set matched to each card. |
| Testimonies navigation cards re-used Bible-cover photos (for example the "Bibles for Kids" photo on "Not Sure Where to Start?"). | `/testimonials` (5 cards) | Replaced with icons that match the destination. |
| Gospel step illustrations (gold line icons) are on-brand and relevant but were rendered at photo size. | `/gospel` "in one view" | Kept and shown at 56px in a soft badge. |
| Duplicates: the boardwalk sunset is used for two different `/start` cards and the `/hope` hero; the hilltop cross for the `/learn` hero, the `/follow-jesus` hero and a `/start` card; the reading-nook photo for both `/resources` and `/testimonials` heroes; the open-Bible photo for three unrelated cards. | `/start`, `/learn`, `/follow-jesus`, `/hope`, `/testimonials`, `/resources` | Each duplicate has its own prompt; the current photo stays until a replacement is supplied. |
| "Bibles for Kids & Teens" shows an invented book cover with readable title text. | `/resources` | Prompt written for a replacement without readable text. |
| Relevant and specific, kept as is: Start hero, Gospel hero, Resources hero, One More Light images, Learn hub cluster photos, Hope "Scripture / Context / Practical Help" and question cards, Bible type cards, blog photos, homepage photos. | | |

All prompts are in `IMAGE-PROMPTS.md` (88 images). Drop each generated file at its listed path and re-run `npm run content:normalize`; it is picked up automatically.

## Cards

Cards are now chosen by content, not copied one-to-one from Webflow:

| Variant | Used when | Look |
| --- | --- | --- |
| **Icon tile, compact** | 12+ cards that all have icons (Hope topics) | 4-column tiles, 40px icon beside the title, optional 2-line description, no CTA row |
| **Icon card** | 2–11 icon cards (Resources, Testimonies) | 44px tinted icon badge, title, description, CTA |
| **Media card** | Any card has a real photo | Inset 16:10 photo, title, description, CTA |
| **Text card** | No image or icon (Learn "hard questions", Follow Jesus questions) | Gold left rule, title, description, "Read the answer" |

Other fixes: link text captured inside card descriptions ("· Explore Christianity Books") is now the card's CTA; icon badge colours rotate through sage, mist, butter and blush; whole cards are one link with a visible focus ring.

## Sections

| Issue | Fix |
| --- | --- |
| No way to reach the 79 articles from the header | Mega menu: Find Hope (24 topics in 4 groups), Learn (5 question clusters with their top questions), Gospel (good news, Follow Jesus steps, keep going). Works on hover, click and keyboard; collapses to an accordion on mobile. |
| "Keep exploring" picked neighbours by sitemap order | Now picks articles from the same Learn cluster (Does God exist?, Jesus & history, Bible, Science & faith, Christianity explained). |
| `&amp;` showing in headings and eyebrows ("Repentance &amp; Faith", "TOOLS &AMP; GUIDES") | Decoded during normalisation. |
| Follow Jesus reading plan ran words together ("Day 1Who is Jesus?John 1:1–18Notice…") | Spacing restored ("Day 1: Who is Jesus? John 1:1–18 Notice…"). |
| Lumen page described a chat box that is not on the page | Rebuilt as an accurate status page (done in the previous round). |

### Still worth deciding (content, not code)

- `/gospel` heading "God Humanity & Sin" is missing a comma on the live site too.
- `/hope` has a large Lumen image in the navy band; consider removing it until Lumen launches.
- Several hub pages end with two calls to action pointing to Lumen, which is not live yet; consider pointing them to Start Here instead.
