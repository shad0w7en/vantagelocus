# Design plan v3: closer to the reference, cleaner grid, video hero

Approved by the owner, 7 Dec 2026, and built on branch `design/v3`. Design v2 (built, on `main`) stays the base for structure, the player, the enquiry form and every rule in `CLAUDE.md`. To return to earlier designs: tag `design-v1`, and v2 is commit `f931576`.

## Owner's answers so far (7 Dec 2026)

- Hero: a **YouTube video** plays as the background.
- Email: keep `uttamyadav2403@gmail.com`, shown smaller with an icon.
- Logo: **card-style wordmark**.
- Colours: **several themes**, so each colour direction is available.

## Rules this plan changes (owner's latest words win)

The owner now wants the reference matched closely. These earlier rules change when this plan is approved, and the docs are updated to match:

| Earlier rule (brand skill, project prompt)                 | New rule                                                                                            |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| "Do not copy the reference's colours or fonts"             | Match its palette and type closely. Its wording, layout details and assets stay its own.            |
| Cards must "pop out and overlap" their neighbours on hover | No overlap anywhere. A clean, aligned grid; hover changes only the image, not its size or position. |
| One dark theme and one light toggle                        | Four themes in a small theme menu (below).                                                          |
| Hero: a still, or a short self-hosted clip                 | A muted YouTube video background, with a still poster frame.                                        |

## What the reference does (measured 7 Dec 2026 at 1440 x 900)

- Fonts: **Cormorant Garamond SemiBold** for the name, headings and footer name, **Poppins** (ExtraLight and Regular) for navigation, titles and body. Both are free (SIL Open Font License), so they can be self-hosted. A few small labels there use Gotham, which is a paid font; Poppins Light covers those.
- Colours: page `#0E232D`, darker bands `#0B1D25` and `#071319`, white and `#DDDDDD` text, `#A0A09F` for secondary text, dark-red buttons.
- Work: three 16:9 frames across the full width (480 px each at 1440 px, no side margin, no gap). Small uppercase titles centred under each.
- Hero: a full-screen video, the name in large uppercase serif, one small line under it, "View Work" at the bottom.
- Footer: name on the left, then short columns (contact, links), a thin rule and a one-line copyright.

## 1. Themes

A small theme button in the header opens a menu with four swatches. The choice is remembered on that device. First-time visitors get **Night**. The light theme keeps the current QR treatment (dark on light).

| Role           | Night (default)    | Night Amber     | Night Mono      | Day                 |
| -------------- | ------------------ | --------------- | --------------- | ------------------- |
| Background     | `#0E232D`          | `#0E232D`       | `#0E232D`       | `#F3EFE8`           |
| Raised / bands | `#0B1D25`          | `#0B1D25`       | `#0B1D25`       | `#FFFFFF`           |
| Deepest band   | `#071319`          | `#071319`       | `#071319`       | `#E9E4DA`           |
| Text           | `#FFFFFF`          | `#FFFFFF`       | `#FFFFFF`       | `#13252E`           |
| Secondary text | `#A0A09F`          | `#A0A09F`       | `#A0A09F`       | `#55626A`           |
| Button / focus | dark red `#8E1B10` | amber `#E3A33B` | white `#FFFFFF` | deep teal `#0E4A5C` |
| Hairlines      | `#1E3A47`          | `#1E3A47`       | `#1E3A47`       | `#D6D0C4`           |

- The dark red is a close match to the reference, not a sampled copy. Final values are fixed during the build so that every text pair passes WCAG AA (4.5:1). The contrast tests cover all four themes.
- Rules: the accent appears only on the main button, focus rings and link hover. No gradients except the hero's legibility scrim. Video frames supply all other colour.
- The current Dusk indigo theme is dropped. It stays in tag `design-v1` and commit `f931576`.

## 2. Type

Self-hosted, subset WOFF2, `font-display: swap`, no font CDN.

- **Cormorant Garamond** 600: the name in the hero (uppercase, 40 to 72 px), section titles (uppercase, 28 to 44 px), the footer name.
- **Poppins** 300 for body text (16 px, line height 1.6) and 400 for navigation, card titles, buttons and footer links (uppercase, 13 to 14 px, letter spacing 0.06em).
- Every link, email and handle uses one style: Poppins 400, 14 px, secondary colour, no underline at rest, underline and text colour on hover and focus. This fixes the mismatched footer links.
- Newsreader and Public Sans are removed.

## 3. Logo (from the visiting card)

The card's language is a serif name, a thin vertical rule, small widely spaced capitals and thin line icons.

```
Full lockup (footer, share image)           Compact (header)
VANTAGE LOCUS │ PHOTOGRAPHER &               VANTAGE LOCUS
              │ CINEMATOGRAPHER
Mark (favicon): VL in the serif, inside a thin square frame
```

- "VANTAGE LOCUS" in Cormorant Garamond 600, the rule 1 px, the role line in Poppins 400 at about a third of the name's height with wide letter spacing.
- Text converted to outlines, so the logo never depends on a font loading. Single colour through `currentColor`, so it works on every theme.
- Header height about 20 px, footer about 28 px (smaller than now).
- I draw it and show it on dark and light before it goes into the site (Phase 1 gate).

## 4. Hero: YouTube video background

```
Desktop                                        Mobile
┌───────────────────────────────────────────┐ ┌─────────────────┐
│ header over video                         │ │ header          │
│                                           │ │                 │
│            muted YouTube video,           │ │  video, cropped │
│            fills the screen               │ │  to fill        │
│              UTTAM YADAV                  │ │   UTTAM YADAV   │
│   Cinematographer, based in Delhi...      │ │ Cinematographer │
│                                           │ │                 │
│               (↓) View work               │ │  (↓) View work  │
└───────────────────────────────────────────┘ └─────────────────┘
```

- Centred text like the reference, over a light scrim so text stays above 4.5:1.
- How it loads: a still poster frame shows first, so the page appears instantly and the poster is what Lighthouse measures. After the page has loaded, the YouTube embed (`youtube-nocookie.com`, muted, looping, no controls, not clickable) fades in over the poster once it starts playing.
- Sizing: the embed is scaled to cover the screen at any aspect ratio, so there are no black bars.
- The poster only, with no video: with reduced motion, on Save-Data connections, with JavaScript off, or if YouTube fails.
- Honest trade-offs: YouTube can briefly show its own title or logo at the start, the embed is heavy (about 1 MB of YouTube's scripts, loaded after the page) and the quality depends on YouTube's streaming. If any of this looks bad in testing, the fallback is a self-hosted clip; the change is one component.
- **Needed from you:** the YouTube link of the video to use, and a start and end time if only part should loop. The poster is a still you supply, or that video's YouTube thumbnail.

## 5. Work grid

```
Desktop ≥ 1100 px: 3 columns          Tablet 640–1099 px: 2 columns   Mobile < 640 px: 1 column
│▏┌──────┐ ┌──────┐ ┌──────┐▕│        │▏┌────────┐ ┌────────┐▕│        │▏┌──────────┐▕│
│▏│ 16:9 │ │ 16:9 │ │ 16:9 │▕│        │▏│  16:9  │ │  16:9  │▕│        │▏│   16:9   │▕│
│▏└──────┘ └──────┘ └──────┘▕│        │▏└────────┘ └────────┘▕│        │▏└──────────┘▕│
│    TITLE    TITLE    TITLE  │        │     TITLE     TITLE    │        │     TITLE    │
│   category category category│        │   category  category   │        │   category   │
```

- The grid uses almost the full width: side margins of 12 to 24 px and gaps of 12 to 16 px, so frames are about 465 px wide at 1440 px (about 40% larger than now). No maximum width cap. At 2200 px and wider, 4 columns.
- Every frame is the same 16:9 size and lines up on rows. Titles in uppercase Poppins, centred under the frame, with the category in secondary text.
- Hover and focus: the frame stays in place. The image brightens slightly and a play mark fades in. Keyboard focus adds a 2 px focus ring. No lift, no scale, no overlap and no corner brackets.
- The style strip uses the same calm treatment: five aligned stills, no overlap.

## 6. Contact

The left column (enquiry form) stays as it is. The right column becomes:

```
✉  uttamyadav2403@gmail.com        thin line icon, Poppins 14 px
◎  @vantage_locus                  thin Instagram icon, links to the profile
┌──────────┐
│ QR code  │                       white modules on transparent (dark themes)
└──────────┘                       dark modules on light (Day, as now)
Scan to open Instagram             one small caption
```

- The large serif email, the "Open Instagram" button and the base line under the QR are removed from this column.
- The QR keeps its quiet zone. Inverted QR codes (light on dark) scan with the iPhone camera, Google Lens and current Android cameras. A unit test decodes both the dark-theme and light-theme versions to the exact Instagram URL.

## 7. Footer

```
VANTAGE LOCUS │ PHOTOGRAPHER &      CONTACT                    LINKS
              │ CINEMATOGRAPHER     ✉ uttamyadav2403@gmail.com  ◎ Instagram
Your Story, Our Lens.                                          ▶ YouTube
──────────────────────────────────────────────────────────────────────
                         © 2026 Vantage Locus
```

- Small logo, tagline in small italic serif, short columns with small uppercase headings, line icons, one link style, a thin rule and a centred copyright. On mobile the columns stack.
- Footer background uses the deepest band colour, as the reference does.

## 8. Header

Compact wordmark on the left. WORK, ABOUT, CONTACT in small uppercase Poppins, centred on desktop. On the right: the Instagram icon and the theme button. The header sits over the hero video, then turns solid after scrolling (as in v2).

## 9. Not changing

Sections and their order, the full-video player and its Instagram and YouTube links, deep links, the enquiry form and its function, accessibility and performance budgets, and all exclusions (no phone, no prices, no testimonials, no e-commerce).

## 10. Tests that change

- Remove the lift, overlap and bracket tests. Add: the grid has equal frame sizes, aligned rows and no overlap at 360, 768, 1440 and 2560 px.
- Theme tests: four themes, the menu works by keyboard, the choice persists, no flash of the wrong theme, and contrast passes for every pair in every theme.
- Hero: poster first, embed only after load, no embed with reduced motion or with JavaScript off. The Content Security Policy allows only `youtube-nocookie.com` frames, as now.
- QR: decodes in both polarities.
- Lighthouse stays at 95 or above on the mobile profile. If the YouTube hero pushes it below that, I'll report it with the numbers rather than hide it.

## Owner decisions

Approved 7 Dec 2026 ("approved, go ahead"). Night is the default theme. The hero's YouTube link follows later; until then the hero shows the poster, and the strict build lists "hero video" as unfinished.

## Built differently from the plan

- Footer: the full lockup's role line would be about 4 px tall at footer size, so the footer uses the wordmark with "Photographer & Cinematographer" set as real text below it. The lockup stays in `assets/brand/logo-lockup.svg` for print and the share image.
- Footer logo (owner's request, 7 Dec 2026): the original camera-sketch logo with the script "Vantage Locus", redrawn in one colour that follows the theme (not its green and brown). The tagline "Your Story, Our Lens." sits under it as text, because inside the drawing it would be about 3 px tall at footer size. The header keeps the slim wordmark. The full camera logo with its tagline is in `assets/brand/logo-camera.svg`.

## Change, 7 Dec 2026: Work slider, "Filmmaker", "Available pan-India."

Owner's request and answers, 7 Dec 2026:

- **Wording:** "Cinematographer" becomes "Filmmaker" on the site, in structured data and in the logo lockup ("Photographer & Filmmaker"). The hero line is "Available pan-India." Delhi stays in the structured data and the search description.
- **Work slider:** 6 films per page, 3 across and at most 2 rows, so new films go onto further pages. It moves only when the visitor uses the arrows, the dots or a swipe; there is no autoplay. Pages slide sideways with native scroll snapping, which also works without JavaScript.
- **Phones:** one film at a time with a peek of the next, swipe or arrows, one dot per film.
- **Reveal:** the first time Work scrolls into view, the films rise 24 px and fade in, 80 ms apart. It only arms when Work starts below the fold, so nothing is ever hidden from a visitor who is already looking at it.
- **Reduced motion:** no reveal and no smooth slide; pages jump.
- **More than 8 steps:** the dots become a "3 / 12" counter.
- The 4-column layout for very wide screens is dropped: 6 per page in every desktop width.

## Change, 7 Dec 2026: looping Work slider, zoom hover, film order

Owner's choices, replacing the parts of the change above that conflict:

- **Order:** the spec ads first (Black Musk, Maggi, MuscleBlaze), then travel (Kuari, Pahad, Kashmir, Shikara).
- **Looping slider that moves on its own:** every page is full. Past the last film the list wraps to the first, so with 7 films page 2 is Shikara then films 1 to 5. The slider moves forward every 6 seconds and loops for ever; Next on the last page and Previous on the first wrap round. It stops while the pointer is over the films, while anything in it has keyboard focus, while it is touched, while a film plays, while Work is off screen and while the tab is hidden. A pause button stops it for good (WCAG 2.2.2); with reduced motion it starts paused. Phones show one film at a time and wrap the same way.
- **Hover:** the picture zooms slightly inside its frame (the frame never moves or grows), and the title and one-line description slide up over the foot of the picture on a dark fade. Keyboard focus does the same. The title and category stay below the frame for touch screens.

## Change, 7 Dec 2026: Photographs section, "Photographer & Filmmaker"

Approved by the owner ("Photographer & Filmmaker, go with your plan", 7 Dec 2026). Replaces the "How I shoot" style strip and the rule that photography is only one line in About.

- **Title:** "Photographer & Filmmaker" in the hero, page title, meta description and structured data.
- **Place:** a "Photographs" section straight after Work, with a "Photos" link in the header between Work and About. Films and photos stay separate: films open the player, photos open a viewer.
- **Categories:** buttons for All, Travel, Product and Events (the owner's "functions"); a category shows only when it has photos. Further categories can be added in one list.
- **Layout:** justified rows that keep each photo's own shape, so portrait and landscape shots are not cropped badly; every row fills the width to the same edges as the Work grid. Each photo's frame uses the nearest common shape (2:3, 3:4, 4:5, 1:1, 4:3, 3:2, 16:9 or 2:1), because the CSP allows no inline styles.
- **Amount:** two rows show first, at every screen width, then "Show more" adds two rows at a time (owner's change, 7 Dec 2026; it was 12 photos). Without JavaScript every photo shows and the category buttons are hidden.
- **Viewer:** clicking a photo opens it large in a dialog with its caption and an "n of total" count. Previous and next buttons, arrow keys and swipe move through the photos shown in the current category, wrapping at the ends; Escape or the close button closes it and focus returns to the photo. Each photo is a link to the large file, so it still opens without JavaScript.
- **Hover:** the same as Work: the picture zooms slightly inside its frame, which never moves; a caption, if the photo has one, slides up over it.
- **Files:** photos are self-hosted in `src/assets/photos/<category>/`, resized to AVIF and WebP at several widths, and lazy-loaded. One line per photo in `src/data/photos.ts` gives the category, alt text and an optional caption.
- **Until the owner's photos arrive** the section shows marked placeholder frames, and the strict build fails, as for the other placeholders.
- **Events:** photos where guests can be recognised need their permission; client or event names appear only with the owner's say-so.
