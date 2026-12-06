# Design plan: vantagelocus.in

Draft for owner approval, 7 Dec 2026. No site code has been written. Approving this plan unlocks Phase 3.

## 1. Subject, audience, job

- **Subject:** the work of Uttam Yadav, a cinematographer and videographer in Delhi. His feed is documentary-leaning: boxing and judo, food, still life, motorbikes, landscape and heritage architecture, in warm natural light with green-leaning shadows.
- **Audience:** brands, event and sports organisers, agencies and individuals deciding whether to hire him, and other creators.
- **Primary job:** get a visitor to watch full films and then contact him. Everything else supports that.

## 2. Concept: the viewfinder

The brand name is "vantage" (a place to look from) and "locus" (a place). The site behaves like a viewfinder: when you point at a film, the autofocus brackets lock onto it and it steps forward.

**The one memorable thing:** project cards that overlap like prints spread on a table, and on hover or focus the chosen card lifts above its neighbours while four thin autofocus corner marks appear around it. Everything else stays quiet so this moment lands.

## 3. Colour

Dark is primary. Hue is a deep dusk indigo with warm bone type and one tungsten-lamp accent, chosen to sit behind warm, green-shadowed footage without competing with it. It is deliberately not the reference's teal-navy, and not the old logo's sage and brown.

| Role           | Dark theme            | Light theme             |
| -------------- | --------------------- | ----------------------- |
| Background     | Dusk `#14131F`        | Paper `#F3EFE8`         |
| Raised surface | Dusk raised `#1F1D2E` | White `#FFFFFF`         |
| Text           | Bone `#ECE6DA`        | Ink `#1A1826`           |
| Secondary text | Fog `#A8A4B8`         | Slate `#5A576E`         |
| Accent         | Tungsten `#E3A33B`    | Tungsten deep `#8A5200` |
| Hairlines      | Rule `#3A3750`        | Rule `#D6D0C4`          |

Measured contrast (WCAG 2.2 ratio, computed, not estimated):

- Dark: text on background 14.79, text on raised 13.27, secondary on background 7.59, secondary on raised 6.81, accent on background 8.37, accent on raised 7.51, background on accent (button text) 8.37.
- Light: text on background 15.24, text on white 17.46, secondary on background 6.06, secondary on white 6.95, accent on background 5.57, accent on white 6.39, background on accent (button text) 5.57.
- Hairlines are decorative only (1.6 and 1.3). Interactive boundaries never rely on a hairline; focus rings use the accent.

Rules of use: the accent appears only on focus brackets, the play mark, focus rings, link hover, and the primary button. No gradients, no decorative colour washes. Video thumbnails supply all other colour.

## 4. Type

Basic and restrained, as asked, with a real scale. Both families are open-licensed and self-hosted as subsetted WOFF2 with `font-display: swap`.

- **Newsreader** (serif) for the name, section titles and the tagline. Weights 300 and 400, italic for the tagline only. Set in normal sentence case, not all caps.
- **Public Sans** (sans) for navigation, titles under cards, body text and buttons. Weights 400 and 600.
- Scale (mobile to desktop, fluid): name 44 to 96 px, section titles 28 to 44 px, card titles 16 to 18 px, body 16 to 18 px, small 14 px. Body line height 1.6; serif display line height 1.05 to 1.15. Body line length capped at 64 characters.
- Avoided: all-caps tracked labels above headings, single highlighted words in headings, middle-dot meta strings, arrows on buttons, monospace "data" labels.

## 5. Layout, section by section

Single page with anchored sections. Left-aligned text throughout except the hero line under the name.

### Header

```
Desktop (sticky, becomes opaque Dusk after scrolling 40px)
┌────────────────────────────────────────────────────────────┐
│ [VL mark]                 Work   About   Contact   (IG) (◐)│
└────────────────────────────────────────────────────────────┘
Mobile 360px: [VL mark]                 Work  About  Contact (IG) (◐)
```

`(IG)` is an Instagram icon link, always visible. `(◐)` is the theme toggle. Links are text, 44 px tap height.

### Hero

```
Desktop 1440x900                          Mobile 360x740
┌──────────────────────────────────┐     ┌─────────────────┐
│ full-bleed still or muted loop   │     │ full-bleed still│
│ dark gradient from bottom-left   │     │                 │
│                                  │     │                 │
│                                  │     │ Uttam Yadav     │
│ Uttam Yadav                      │     │ Cinematographer │
│ Cinematographer                  │     │ Based in Delhi, │
│ Based in Delhi, shooting         │     │ shooting across │
│ across India.   [ View work ]    │     │ India.          │
│                                  │     │ [ View work ]   │
└──────────────────────────────────┘     └─────────────────┘
```

Text is bottom-left, over a gradient scrim sized so contrast stays above 4.5. The tagline "Your Story, Our Lens." sits in the footer, not here, to keep the hero quiet.

### Work (the main event)

```
Desktop: 3 columns, 16:9 cards, each overlapping its neighbours by about 3%,
middle column dropped 28px so the rows interlock like a spread of prints.

 ┌─────────┐┌─────────┐┌─────────┐
 │  film 1 ││         ││  film 3 │
 └─────────┘│  film 2 │└─────────┘
 Title 1    └─────────┘ Title 3
 Category    Title 2    Category
 ┌─────────┐ Category  ┌─────────┐
 │  film 4 │┌─────────┐│  film 6 │
 └─────────┘│  film 5 │└─────────┘
            └─────────┘

Hover or keyboard focus on film 2:
 ┌─────────┐    ┌┐───────┌┐   ┌─────────┐
 │  film 1 │    ││ lifts ││   │  film 3 │   corner marks: 4 tungsten brackets,
 └─────────┘    │ above  │    └─────────┘   2px lines, 14px legs, 10px inset
                ││ both  ││                 soft shadow below; neighbours stay put
                └┘───────└┘

Mobile: one column, no overlap (overlap hurts tap targets), cards stacked
with 20px gaps. Tap opens the player.
```

- Each card is a real `<button>` named "Play <title>". The title and category are always visible under the card (never hover-only).
- Cards are ordered by the owner's chosen `order`, not by date.
- No filter bar. The page is one place for the films. If the number of projects grows past about 12, add a simple category filter then.

### Style strip

```
Desktop                                         Mobile
Left: short statement (2 to 3 sentences)         Statement on top,
Right: 5 overlapping portrait stills             then the stills as a
       on a shared baseline, middle one raised,  horizontal swipe row
       hover lifts one above the rest            (no overlap).
```

Reuses the same lift behaviour as the Work grid. Stills are non-interactive (no player), but still respond to hover and focus with the same lift so the page feels consistent.

### About

Two short paragraphs in the owner's own facts. One sentence mentions photography and editing as supporting skills. A small portrait of Uttam on desktop, hidden on mobile if there is no photo. Left-aligned, 64-character line length.

### Contact

Updated 7 Dec 2026 at the owner's request: the phone number and WhatsApp are removed, and an enquiry form is added.

```
Desktop                                          Mobile
┌───────────────────────────────────────────┐   ┌───────────────────┐
│ Contact                                   │   │ Contact           │
│ For shoots and collaborations, send an    │   │ For shoots and... │
│ enquiry or write directly.                │   │ Send an enquiry   │
│ Send an enquiry          email address    │   │ [form fields]     │
│ [Name]    [Email]        [Open Instagram] │   │ [ Send enquiry ]  │
│ [What is the shoot?]     [QR tile]        │   │ email address     │
│ [Date]    [City]         Scan to open...  │   │ [Open Instagram]  │
│ [Message           ]     Based in Delhi.. │   │ [QR tile]         │
│ [ Send enquiry ]                          │   │ Based in Delhi... │
└───────────────────────────────────────────┘   └───────────────────┘
```

- The enquiry form is plain HTML that posts to the site's own function (`/api/enquiry`), which emails the owner through Resend: no script and no third-party request from the page. Name, email and message are required; what the shoot is, date and city are optional. No budget or price field. A honeypot field catches bots. After sending, the visitor lands on `/thanks/`; if sending fails, on `/enquiry-error/` with the email address (both not indexed).
- Email is a `mailto:` link. No phone number, `tel:` or WhatsApp link anywhere; the post-build audit fails if one appears.
- The QR is generated at build time as an SVG from `https://www.instagram.com/vantage_locus/`. It is drawn as dark modules on a light tile in both themes (QR readers need that polarity), with a four-module quiet zone. A caption says what it opens.
- The Instagram profile is reachable from the header, the contact section and the footer.

### Footer

Logo (single colour), the tagline "Your Story, Our Lens.", Instagram and YouTube links, and the copyright line.

## 6. Interaction and motion

- **Hover and focus (cards):** transform `translateY(-12px) scale(1.04)` over 180 ms ease-out, z-index above neighbours, shadow `0 24px 48px -12px rgba(0,0,0,.6)`, four corner brackets fade in over 120 ms. Keyboard focus gives the same result plus a 2 px accent focus ring.
- **Touch (`hover: none`):** no lift. A tap opens the player directly. Nothing depends on hover.
- **Reduced motion:** no transform. The brackets and the focus ring still appear, so the effect remains legible without movement.
- **One orchestrated moment:** on first load only, the hero image pulls focus: it eases from 8 px blur and 1.03 scale to sharp over 900 ms. It does not run for reduced-motion users or on later visits in the same session.
- Nothing else animates on its own. No scroll-triggered fade-ups, no parallax, no autoplaying audio.

## 7. Video player

```
┌──────────────────────────────────────────────────────────┐
│ scrim over page (Dusk at 88%)                       [ ✕ ]│
│   ┌────────────────────────────────────────────────┐     │
│   │            full YouTube video, 16:9            │     │
│   └────────────────────────────────────────────────┘     │
│   Project title                                          │
│   One-line description                                   │
│   [ View on Instagram ]   [ Watch on YouTube ]           │
└──────────────────────────────────────────────────────────┘
```

- Opens on click, Enter or Space on a card. Closes on Esc, the close button or a click on the scrim.
- Embeds the **full video** from `youtube-nocookie.com`. The iframe is created only when the player opens and removed when it closes, so playback stops and nothing loads in advance.
- Focus moves into the dialog and is trapped there; on close it returns to the card that opened it.
- The Instagram button appears only when a project has an Instagram post or reel. The YouTube link is always there as a fallback if the embed fails.
- Deep link: `#work/<slug>` opens that project's player on load and when shared.
- The page behind does not scroll while the dialog is open.

## 8. Components and data

Components: Header, ThemeToggle, Hero, ProjectCard, ProjectGrid, PlayerDialog, StyleStrip, About, ContactSection, QrCode, Footer, SkipLink.

Project record (one typed data file, validated at build): `slug`, `title`, `description`, `category`, `thumbnail` (file and alt text), `youtubeId`, `instagramUrl` (optional), `featured`, `order`. Contact details live in one `site.ts` constants file. Adding a project means adding one block.

## 9. Tech decisions

| Decision      | Choice                                             | Reason                                                     |
| ------------- | -------------------------------------------------- | ---------------------------------------------------------- |
| Framework     | Astro, TypeScript strict, static output            | Fast image-heavy site with almost no JavaScript by default |
| Styling       | Plain CSS with custom properties                   | Two themes by swapping tokens; no framework weight         |
| Interactivity | Small vanilla TypeScript modules                   | Only the player, hover state and theme toggle need script  |
| Video         | YouTube `youtube-nocookie.com`, created on click   | Full videos with no hosting cost; no cookies until played  |
| QR code       | Generated at build with a small library, SVG       | No third-party service, fully testable                     |
| Images        | Astro image pipeline, AVIF and WebP with fallbacks | Large stills stay light                                    |
| Fonts         | Newsreader and Public Sans, self-hosted            | No third-party requests                                    |
| Tests         | Vitest, Playwright, axe-core, Lighthouse CI        | As the prompt specifies, enforced in CI                    |
| Hosting       | Cloudflare Pages from Git, domain vantagelocus.in  | Free tier, global CDN, simple headers config               |

## 10. Review against the brief: what I changed from my first instinct

My first draft followed the reference too closely. Revisions made before writing this plan:

- **Palette:** first idea was near-black with an amber accent. Near-black with one bright accent is a common default, so I moved the base to a distinctly hued dusk indigo and tied the amber to a reason (tungsten lamp light), limiting it to focus marks and the primary button.
- **Type:** first idea was a large all-caps serif name, as on the reference. Changed to mixed-case Newsreader with a plain sans for everything else.
- **Cards:** first idea was a grid of identical rounded, shadowed cards. Changed to square-cornered frames that genuinely overlap, interlocked by a column offset, with autofocus brackets as the hover signature.
- **Reference's "What I'm working on" effect:** kept the lift-above-neighbours behaviour, but applied it to the films themselves rather than to a separate promo section, and added the brackets.
- **Dropped as generic or off-brief:** a client-logo row, eyebrow labels, numbered sections, a services grid, a form, a store, a newsletter, any cookie banner.

**How it differs from reilinjoey.com:** different palette and typefaces, mixed-case headings, a single scrolling page with overlap built into the main grid, autofocus brackets, no store or agency or client-logo row, plus a QR contact block specific to this brand.

## 11. Quality notes that follow from the design

- Mobile first. The overlap is desktop-only and is replaced by a clean single column on touch and narrow screens.
- Interactive targets are at least 44 px. Focus is always visible.
- Titles and categories are visible without hover, so touch and keyboard users miss nothing.
- Thumbnails need alt text. The strict build fails if one is missing or if a placeholder is left.

## 12. What I need you to decide

1. Approve the dark-indigo and tungsten palette, or ask for another direction.
2. Approve Newsreader plus Public Sans, or name a different pairing.
3. Approve the overlap-and-bracket hover on the Work grid and the style strip.
4. Confirm the contact layout (enquiry form, email, Instagram button, QR; no phone, updated 7 Dec 2026).
5. Reply "approved" and I will start Phase 3 (project setup and the test harness); I will still not touch design pages until the harness is green.
