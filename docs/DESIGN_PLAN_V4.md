# Design plan v4 (proposal, not approved)

Status: proposal on branch `feat/pro-redesign`, written 7 Dec 2026. Per `CLAUDE.md`, no site code is written until the owner approves this plan in writing. Design v3 stays the base. Everything in `CLAUDE.md`, the brand skill and `docs/PROJECT_PROMPT.md` still applies: Astro, single page, dark cinematic, no phone, no prices, no testimonials, no e-commerce.

## 1. What I found

- The v3 site is built and audited (Lighthouse 100, LCP 1.0 s, about 1.8 KB of page scripts). Layout, type and themes are in good shape.
- Every content block is still a marked placeholder: six sample films, the hero still, five style stills, the style and About text. A visitor cannot judge a cinematographer from placeholders, so real content moves the site further than any new layout.
- The hero is a YouTube embed. Research says a default YouTube embed is around 1.3 MB and blocks the main thread; a click-to-play facade is about 100 KB. The player dialog already works as a facade (the iframe is created on click). The hero is the one place the heavy embed loads on its own.
- Portfolio guidance from video-portfolio sources: lead with a 60 to 90 second showreel, show 5 to 8 projects, and make it easy to hire you.

## 2. Proposed changes (each is small and optional; the owner picks)

| #   | Change                                                                                                                                                                                     | Why                                                                                                           | Cost / risk                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| A   | Add a "Watch showreel" button in the hero that opens the existing player with the full reel (one new entry flagged `showreel: true`, hidden from the grid unless the owner wants it there) | The reel is the first thing clients watch; the hero loop is only atmosphere                                   | None to budgets; one data field                                        |
| B   | Offer a self-hosted 6 to 10 s muted loop (WebM and MP4, under 2 MB, poster kept) as an alternative to the YouTube hero                                                                     | Removes about 1 MB of third-party script, avoids YouTube's title flash. V3 already named this as the fallback | Owner must export the clip; keep YouTube as the default until supplied |
| C   | Cap the grid at 8 films on first view, with the rest behind one "More films" control in the same grid                                                                                      | Matches the 5 to 8 guidance, keeps the page short                                                             | Hidden when there are 8 or fewer films                                 |
| D   | Optional `role` field per film (for example Cinematography, Cinematography and edit), shown under the category in the player only                                                          | Clients want to know what he did. Never invented; omitted when empty                                          | One schema field and test                                              |
| E   | Showreel and film pages are one dialog; add `Previous / Next film` buttons inside the player                                                                                               | Keeps a visitor watching without closing and reopening                                                        | Focus-trap and hash tests extended                                     |
| F   | Typographic polish: fluid type scale with `clamp()`, optical sizes for Cormorant at display sizes, tabular alignment of small labels                                                       | Sharper first screen without new colours or fonts                                                             | CSS only                                                               |
| G   | Placeholders fail the strict build as now; add a visible "owner checklist" in `docs/OPEN_ITEMS.md` ordered by impact (reel, hero, 6 films, stills, About)                                  | Real content is the blocker                                                                                   | Docs only                                                              |

Not proposed: new pages, a services section, prices, filters on every category, a photography gallery, parallax, scroll-jacking, custom cursors, grain overlays. They fight the owner's "minimal, no unnecessary animation" brief.

## 3. Unchanged

Palette and four themes, fonts, 16:9 aligned grid with no overlap, hover and focus behaviour, enquiry form and function, QR code, header, footer, accessibility and performance budgets, all exclusions.

## 4. Tests added or changed

- Showreel button opens the right video; Esc, backdrop and close return focus to the button.
- Previous / Next move focus and update the hash; they wrap or disable at the ends (decide in build).
- "More films" is hidden at 8 films or fewer, keyboard reachable, and does not move existing cards.
- `role` is optional and validated; nothing renders when it is absent.
- If B is chosen: the hero video has `muted`, `playsinline`, no controls, a poster, and does not load with reduced motion or Save-Data. Budgets stay at 95 or above.
- The forbidden-words and no-phone tests stay green.

## 5. Decisions needed from the owner

1. Which of A to G to include (my suggestion: A, D, E, F, G; B when he has a clip; C only when there are more than 8 films).
2. The showreel: a YouTube link, 60 to 90 seconds.
3. The real content listed in `docs/OPEN_ITEMS.md`.
4. Approve this plan in writing, or tell me what to cut.

## 6. Sources used

- Showreel length and project count: Pixpa, "How to create a videography portfolio".
- YouTube embed weight and facade: Frontend Masters, "YouTube Embeds are Bananas Heavy"; web.dev video performance.
