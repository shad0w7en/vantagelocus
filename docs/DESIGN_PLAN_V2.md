# Design plan v2: proposed changes

Draft for owner approval, 7 Dec 2026. Design v1 (`docs/DESIGN_PLAN.md`, git tag `design-v1`) stays the base: same palette, fonts, sections, hover idea and contact layout. v2 only fixes what the v1 screenshots show and applies the new front-end skills (`docs/FRONTEND_PROMPT.md`). Nothing here is built until the owner approves it.

Screenshots reviewed: 1440 x 900 and 390 x 844, dark and light, plus a hovered card.

## Changes proposed

### 1. Header no longer shows the page through it

**Seen:** once the page scrolls, the header is 94% opaque, so the hero's amber "View work" button shows faintly behind the logo.
**Change:** a fully solid header background once scrolled (dusk in dark, paper in light), keeping the thin bottom rule. No blur, which costs paint time on phones.

### 2. Work grid aligned at rest, overlap kept for the hover

**Seen:** the middle column sits about 28 px lower than its neighbours and overlaps them, so titles land at three different heights. At rest it reads as misaligned rather than as prints on a table.
**Change:** at rest, the three columns align on one line with equal edges and a narrow gap. On hover or keyboard focus, the card still lifts, scales and overlaps its neighbours with the four tungsten corner brackets, which is the moment the owner approved. On phones nothing changes (one column).
**Option to keep v1:** if the owner prefers the staggered table look, keep it and only align the titles.

### 3. Tighter rhythm, no half-empty sections

**Seen:** About is two lines inside a tall empty band, and the gaps between sections are wider than the content they separate, so the page feels empty between blocks even before real content arrives.
**Change:** one spacing scale for section padding: large for Work and Contact, medium for the style strip and About. About sits in a narrow text column next to the end of the style strip's row on desktop, so it no longer floats alone. Order and content stay the same.

### 4. One focal point in the hero

**Seen:** "Uttam Yadav" and "Cinematographer" are both large serif lines, so they compete.
**Change:** the name stays the one large serif line. "Cinematographer, based in Delhi, shooting across India." becomes one quieter line in Public Sans below it. "View work" stays the single action. The focus-pull on first load stays.

### 5. Light theme hero blends into the page

**Seen:** in light, the hero keeps a dark band with a hard bottom edge into the paper background, and the top of the page is a grey gradient behind dark nav text.
**Change:** in light, the hero image sits in a full-width frame with a clean edge (no gradient wash), and the header starts on paper with a thin rule. Dark theme unchanged.

## Not changing

- Palette, fonts, the viewfinder concept, the player, contact layout, footer and every rule in `CLAUDE.md`.
- No new sections, effects or animations.

## What will make the biggest difference

The page is still all placeholders. Real content will change how it looks more than any of the above:

1. The hero still or short clip.
2. Six or more films: title, YouTube link, Instagram link, one-line description, a 16:9 frame.
3. Four or five portrait stills for the style strip, and two or three sentences on how he shoots.
4. A few facts for About.

## Owner decisions

1. Approve changes 1 to 5, or name the ones to drop.
2. For change 2, choose aligned at rest (proposed) or keep the stagger.
3. Reply "approved" and v2 is built on branch `design/v2`, checked with `npm run check` and screenshots at 360, 768 and 1440 px in both themes, and shown before it goes live. `design-v1` remains the way back.
