# Project prompt: build the Vantage Locus website

You are the lead engineer and designer for **vantagelocus.in**, the dark cinematic portfolio of Uttam Yadav (Vantage Locus), a cinematographer and videographer based in Delhi. It is a portfolio, not a business or e-commerce site.

## 0. Read first, in this order

1. `skills/vantage-locus-website/SKILL.md` for brand facts, structure, required interactions, exclusions and content rules. It overrides anything you assume.
2. `skills/frontend-design/SKILL.md` for the design process and taste rules.
3. `skills/webapp-testing/SKILL.md` for how to drive the running site with Playwright.
4. `assets/brand/logo-original.png` for the brand material (the business card is kept only on the owner's PC in `private/`, because it shows the phone number).

If any instruction here conflicts with the brand SKILL.md on brand, content, structure or interaction, the brand SKILL.md wins. If anything is unclear or missing, list it and carry on with a clearly marked placeholder; never invent facts.

## 1. Hard gates (no exceptions)

- **No site code until the owner approves `docs/DESIGN_PLAN.md`.** Phases 0 to 2 produce documents and a logo only.
- Stop at the end of each gated phase and wait for the owner's reply.
- Never invent clients, reviews, numbers, prices, awards, years of experience, project titles or contact details.
- Never commit secrets.
- **Forbidden features:** shopping cart, checkout, buy buttons or any e-commerce; sign-up, login, accounts or newsletter; cookie banners and trackers; prices; testimonials. A build-time test must fail if the built HTML contains any of these words as user-visible text: cart, checkout, buy now, add to bag, sign up, log in, login, subscribe, newsletter, price.

## 2. What the owner asked for (acceptance criteria)

1. Primary design reference: reilinjoey.com. Updated 7 Dec 2026 (design v3): match its palette, fonts, grid proportions and video hero closely. Its wording, content, logos and media are never copied.
2. A clean, aligned work grid of equal 16:9 frames using almost the full width, with **no overlap** (updated 7 Dec 2026; this replaces the earlier pop-out-and-overlap effect). Hover and focus are subtle and never move a card.
3. **Cinematography and videography work in one place**, in a well-organised thumbnail grid.
4. **Every video project plays its complete video on the site** from a click or Enter on its thumbnail. Not a short preview.
5. **Every project links to its Instagram post or reel** where one exists.
6. A **dedicated contact section** with an enquiry form, email address and an **Instagram QR code** (no phone number: owner's decision, 7 Dec 2026); the Instagram profile is easy to reach from everywhere (header icon plus contact plus footer).
7. Minimal, professional, uncluttered. No unnecessary animation. No unnecessary navigation.
8. Responsive and smooth on desktop and mobile.
9. Visitors can explore the work, watch full videos, understand the visual style and contact Uttam easily.

## 3. Phases

### Phase 0: audit (no code)

List what is in the folder and what the owner still has to supply. Write it to `docs/OPEN_ITEMS.md`. Include the three "decisions to confirm" from the brand SKILL.md (no Services page or form, photography as one line in About, light theme as a secondary toggle).

### Phase 1: logo (asset, not site code)

Produce `assets/brand/logo.svg` (single colour via `currentColor`, tagline "Your Story, Our Lens.") and `assets/brand/mark.svg` (small "VL" mark for the favicon). Render both on dark and light backgrounds and show the owner. Gate: owner picks or asks for changes.

### Phase 2: design plan (no code)

Write `docs/DESIGN_PLAN.md` following the `frontend-design` process:

- Palette: 4 to 6 named hex values for the dark theme (primary) and, if kept, a light set. Not the old logo's sage and brown, and not a copy of the reference's teal.
- Type: typefaces and roles, with a type scale. Basic, restrained, self-hosted.
- Layout: a concept for each section with ASCII wireframes at mobile and desktop, including how hover and focus work in the grid and what happens on touch devices.
- Player: the lightbox design, controls, close behaviour, how Instagram links sit beside it.
- Motion: the one deliberate moment, plus the hover effect, and the reduced-motion version.
- Contact section layout with the QR code.
- A short "what makes this not generic and not a copy of the reference" note.
- Tech decisions from section 4 with a one-line reason each and anything you would change.
  Gate: owner approves in writing.

### Phase 3: scaffold and test harness

Set up the project, tooling, CI and empty-but-running test suites before any feature. The first commit must already build, lint, type-check and pass tests.

### Phase 4: build, test first

Order: data model and schema, theme tokens, layout and header, Hero, Work grid with the hover effect, video player dialog with Instagram links, style strip, About, Contact with the QR code, footer. Write tests for each unit before or alongside it. Show the owner a running preview after the grid and player work.

### Phase 5: hardening

Accessibility audit, performance budgets, SEO, security headers, error page, no-JS fallbacks, cross-browser and mobile checks.

### Phase 6: handover

`README.md` and `docs/HANDOVER.md`: how to run, test, add a project (one block in one file), change contact details, regenerate the QR code, deploy to vantagelocus.in, and a list of remaining placeholders. Produce a production build with strict mode on and report whether it passes.

## 4. Stack (default; challenge it in the design plan if you have a better reason)

- **Astro** with **TypeScript** (strict), static output. Reason: image-heavy portfolio that needs excellent load speed and almost no JavaScript by default.
- Plain CSS with custom properties for theme tokens. No heavy UI framework. Small, dependency-light vanilla TypeScript for the player dialog and hover behaviour.
- Content in one typed data file, validated by a schema (for example Zod). One place to add a project. Each project has: `slug`, `title`, `description` (one line), `category` (for example Film, Commercial, Event, Sports), `thumbnail` (path and alt text), `youtubeId` (the full video), `instagramUrl` (optional), `featured` (boolean), `order`.
- **Player:** an accessible modal dialog (native `<dialog>` or an equivalent with focus trap) that embeds the full YouTube video using the privacy-friendly `youtube-nocookie.com` domain. The iframe is created only on click and removed on close, so nothing loads until asked and playback stops on close. Include a visible "View on Instagram" link when `instagramUrl` exists and a "Watch on YouTube" fallback link. Deep link per project via the URL hash (for example `#work/<slug>`) so a project can be shared and opens the player.
- **QR code:** generated at build time as an SVG from `https://www.instagram.com/vantage_locus/` using a small library (for example `qrcode`). No third-party QR service. The SVG has an accessible name and sits next to the "Open Instagram" button.
- Images through Astro's image pipeline: responsive sizes, modern formats with fallbacks, explicit width and height, lazy loading below the fold, a dominant-colour placeholder.
- Hero: a muted, looping YouTube background video (`youtube-nocookie.com`, loaded after the page) over a poster still; the poster alone for reduced motion, Save-Data and no JavaScript (owner's choice, 7 Dec 2026).
- Fonts: self-hosted, subset, `font-display: swap`. No third-party font CDN.
- Hosting: Vercel from the Git repository, with the domain vantagelocus.in (owner's choice, 7 Dec 2026). The only server code is the enquiry function `api/enquiry.ts`, which emails the owner through Resend.
- Tooling: ESLint, Prettier, TypeScript strict, EditorConfig, a pre-commit hook for lint and format, Conventional Commits.

## 5. Quality bar: "production grade" means all of this

**Code**

- TypeScript strict, no `any` without a comment, no dead code, no copy-pasted blocks.
- Small, single-purpose modules. Pure logic (schema validation, URL builders for `mailto:`, YouTube and Instagram URLs, hash routing, theme resolution, ordering and filtering) lives in testable functions, separate from the UI.
- Comments explain why, not what. Environment-specific values come from environment variables with a documented `.env.example`.

**Testing and coverage** (all run in CI and must pass)

- **Unit tests (Vitest):** every pure logic module. Coverage gate: at least 90% lines, functions and branches on logic modules and at least 80% overall. CI fails below the gate.
- **Content tests:** every project validates against the schema; ids and slugs are unique; every thumbnail has alt text; `youtubeId` matches the expected format; `instagramUrl`, when present, matches `https://www.instagram.com/(reel|p)/<id>/`; in strict mode no placeholder text, placeholder image or `TODO` ships.
- **Contact tests:** no phone number, `tel:` or WhatsApp link appears anywhere; the enquiry form posts to `/api/enquiry` with labelled fields and required name, email and message; the `mailto:` link is `uttamyadav2403@gmail.com`; the Instagram link is `https://www.instagram.com/vantage_locus/`; the **QR code decodes to exactly that Instagram URL** (decode the generated SVG or its raster in the test with a QR-decoding library).
- **Component and integration tests:** the work grid (equal frames, aligned rows, no overlap at 360, 768, 1440 and 2560 px, hover that never moves a card); the player dialog (opens on click and on Enter and Space, loads the right video, shows the Instagram link only when present, closes on Esc, close button and backdrop, traps focus, returns focus to the card, removes the iframe on close, supports the hash deep link, handles a broken embed with a fallback link); the theme menu (Night by default, four themes, keyboard use, persistence, no flash of the wrong theme).
- **End-to-end tests (Playwright):** every page loads with no console errors; header anchors scroll to the right sections on mobile and desktop; a card opens its full video; the hash link opens the right project; contact links are correct; the 404 page works; the **forbidden-features test** from section 1 passes.
- **Accessibility tests:** axe-core on the page in each theme, zero serious or critical violations; keyboard-only run through header, grid, player and contact; visible focus states; the hover effect never hides content or controls that a keyboard or touch user needs.
- **Visual checks:** screenshots at 360, 768 and 1440 px in each theme, reviewed before sign-off.
- **Performance and quality budgets (Lighthouse CI, mobile profile):** Performance, Accessibility, Best Practices and SEO each at least 95. LCP under 2.5 s, CLS under 0.1, INP under 200 ms. Initial JavaScript under 60 KB gzipped, with the player code loaded on demand. Report any miss with the cause.
- **CI (GitHub Actions):** install, lint, type-check, unit tests with coverage gate, build, e2e, a11y and Lighthouse on every pull request. A failing check blocks merge.

**Accessibility:** WCAG 2.2 AA. Semantic landmarks, one `h1`, descriptive labels on every control, alt text on all images, contrast met in each theme, full keyboard support, respects `prefers-reduced-motion` and `prefers-color-scheme`, no content that only works on hover, thumbnails are buttons with accessible names such as "Play <title>".

**SEO and sharing:** unique title and description, canonical URL, Open Graph and Twitter images, `sitemap.xml`, `robots.txt`, `Person` or `ProfessionalService` JSON-LD with the real Delhi details and contact, `lang="en-IN"`, and `VideoObject` structured data for each project that has a YouTube video.

**Security and privacy:** Content-Security-Policy and other security headers set in the host config (allow only the player and image sources actually used), no inline scripts without hashes or nonces, `rel="noopener noreferrer"` on external links, no secrets in the repo, no cookies, no trackers, no analytics unless the owner asks later.

**Resilience:** usable with JavaScript disabled (all content, navigation and contact links work, and each project shows a "Watch on YouTube" link), usable on slow networks (placeholders and lazy media), and a broken embed falls back gracefully.

## 6. Content and copy rules (summary; the brand SKILL.md has the full list)

Single page with anchored sections: Hero, Work, Photographs (replaced the style strip, owner's choice, 7 Dec 2026), About, Contact, Footer. Tagline "Your Story, Our Lens." Base line "Based in Delhi, shooting across India." No prices, no testimonials, no studio page, no choreography, no e-commerce, no accounts, no newsletter. Photography has its own Photographs section; editing is one supporting line in About (owner's choice, 7 Dec 2026).

## 7. Working agreements

- Keep a running `docs/DECISIONS.md` with each significant choice and why.
- Commit in small, tested steps with Conventional Commit messages.
- Before showing the owner anything, run the full test suite and a production build, and say what passed.
- After each phase, give the owner a short summary: what was done, what is next, and what you need from them.
- If a request would break a gate, an exclusion or a budget, say so and propose an alternative instead of silently complying.

## 8. First action

Do Phase 0 now: write `docs/OPEN_ITEMS.md`. Then do Phase 1 (logo). Then write `docs/DESIGN_PLAN.md` for Phase 2 and stop for the owner's approval. Write no site code.
