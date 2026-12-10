# Decisions log

## 7 Dec 2026, Phase 3

- **Build and test location:** the project is developed and verified outside the Windows folder, and only source files are copied in. Reason: installing packages from a Linux environment into a Windows folder creates Linux-only binaries that will not run on Windows. Run `npm install` once in the folder on Windows.
- **ESLint 9, not 10:** `eslint-plugin-jsx-a11y` does not support ESLint 10 yet, and `eslint-plugin-astro` 3.x requires it. Used ESLint 9 with `eslint-plugin-astro` 1.x. Revisit when jsx-a11y supports ESLint 10.
- **Strict build:** `npm run build:strict` fails while any project has `placeholder: true`, and the post-build guard also fails on placeholder text. Verified: it exits with code 1 today, as intended.
- **Post-build guard:** `scripts/check-dist.ts` reuses the same TypeScript rules as the unit tests (no duplicated word lists). It checks forbidden terms, `lang="en-IN"` and image alt text on every built page.
- **Playwright preview server:** Astro 7's `preview` can detach into the background in some environments, which makes Playwright think it exited. The config uses `--ignore-lock` to keep it in the foreground.
- **Security headers:** `vercel.json` (originally `public/_headers`) sets a strict Content-Security-Policy with no `unsafe-inline`. Stylesheets are never inlined (`build.inlineStylesheets: 'never'`). The theme-without-flash script in Phase 4 must be an external file or use a hash, not an inline script.
- **Lighthouse:** reports are written to `.lighthouseci/` and not uploaded anywhere.
- **Dependency audit:** `npm audit` reports 4 moderate issues, all in `@lhci/cli` (a development tool that is not shipped). Production dependencies report none.
- **Astro telemetry:** disabled in this workspace with `astro telemetry disable`. Run the same command on your machine if you do not want usage data sent.
- **Git:** no repository was created in the folder. Git needs permission to delete lock files, which the folder does not grant in this setup. Run `git init` yourself, or ask me to when a GitHub repository exists.

- **CI workflow location:** the folder permissions block writing under `.github`, so the workflow is saved as `ci/ci.yml`. Move it to `.github/workflows/ci.yml`. The empty `.github` and `.claude` folders in the project can be deleted.

## 7 Dec 2026, Windows verification

- **Node:** installed Node 26.14 LTS (winget) on the owner's machine. `npm run check` passes: 100 unit tests, 50 browser tests (4 desktop-only tests skip on the mobile profile by design), coverage 100% on `src/lib`, 97.5% overall.
- **Line endings:** Git for Windows sets `core.autocrlf=true` system-wide, which would check files out as CRLF and fail `prettier --check`. `.gitattributes` forces LF.
- **Lint on a fresh checkout:** `import.meta.glob` types came only from the generated `.astro/types.d.ts`, which does not exist until `astro sync`/`check` runs, and `check` runs lint first. `src/env.d.ts` references `astro/client` directly. This would also have failed in CI.
- **Player accessibility test:** axe was scanning inside YouTube's embedded page and intermittently flagged YouTube's own `#movie_player` (`aria-prohibited-attr`). The test now uses `iframes: false`: our dialog and the iframe element are still scanned; YouTube's internal markup is not.
- **Git:** repository initialised on `main`; CI workflow moved to `.github/workflows/ci.yml`; `_to_delete` and `ci/` removed.

## 7 Dec 2026, phone removed, enquiry form added (owner's request)

- **Phone and WhatsApp removed** from the site, structured data, code, tests and docs. `auditHtml` now fails the build on any `tel:`/WhatsApp link or an Indian mobile number in page text (it matches the pattern, so the number itself is not stored in the repository).
- **Business card images** (they show the number) moved to `private/`, which git ignores. They stay on the owner's PC.
- **Enquiry form** (`src/components/EnquiryForm.astro`): plain HTML, no script. First built for Netlify Forms; moved to a Vercel Function the same day (see below). Required: name, email, message. Optional: what the shoot is, date, city. No budget or price field. Honeypot `bot-field`. Success page `/thanks/` (noindex).
- **CSP** `form-action` changed from `'none'` to `'self'` so the form can post to the site itself.
- **Git history** rebuilt into one clean first commit before the first push, so the number never reached GitHub.

## 7 Dec 2026, host moved from Netlify to Vercel (owner's choice)

- **Why:** Netlify's free plan injects a "Powered by Netlify" badge that cannot be hidden; the site's CSP blocked it, leaving an invisible box and console errors. The owner chose Vercel.
- **Plan:** Vercel Hobby for now. The owner was told that Hobby is limited to non-commercial use under Vercel's terms (a business portfolio may need Pro, and Vercel can pause Hobby projects) and that Hobby content may be used for AI training, and chose to start on Hobby while the site has little traffic. Moving to Pro needs no code change.
- **Enquiry form:** `api/enquiry.ts`, a self-contained Vercel Function (no imports from `src/`, so bundling cannot depend on module resolution). It checks the honeypot, validates and cleans the fields, and emails the owner through Resend's HTTP API with `reply_to` set to the visitor. 303 redirect to `/thanks/`, or `/enquiry-error/` on failure. Env: `RESEND_API_KEY` (secret, set in Vercel), optional `ENQUIRY_TO`, `ENQUIRY_FROM`. Default sender `onboarding@resend.dev` only delivers to the Resend account's own email, so the Resend account must use the owner's address until `vantagelocus.in` is verified in Resend.
- **Headers:** moved from `public/_headers` to `vercel.json` (same values; Vercel ignores `_headers`). `netlify.toml` removed. Unit tests read `vercel.json`.
- **Coverage:** `api/**` is measured with the same 90% gate as `src/lib/**`.

## Build decisions

- Dark default regardless of OS setting; light is a toggle.
- No VideoObject structured data (no upload dates yet).
- Scripts never inlined (CSP); enforced by the post-build audit.
- Lighthouse runs on the home page only; the 404 page is intentionally not indexable.

## Design versions

- 7 Dec 2026: the owner approved `docs/DESIGN_PLAN.md` as design v1. Git tag `design-v1` marks it; to go back, check out or redeploy that tag. Design v2 is worked on in branch `design/v2` and needs its own approval before it replaces v1.
- 7 Dec 2026: the owner approved `docs/DESIGN_PLAN_V3.md` (design v3). Built on branch `design/v3`. Design v2 is commit `f931576`.

## 7 Dec 2026, design v3

- **Closer to the reference, by the owner's choice:** palette and fonts now match reilinjoey.com (measured in a browser: Cormorant Garamond, Poppins, `#0E232D`). The brand skill and project prompt were updated, since they had said not to copy colours or fonts. Its wording, logos and media are still never used.
- **No overlap:** the pop-out-and-overlap hover is gone; the grid has equal, aligned frames. Tests check size, alignment, column count and no overlap at four widths.
- **Four themes** through a native `popover` menu (no library; Escape and click-outside come from the browser). Choices saved by v1/v2 (`dark`, `light`) map to Night and Day. The menu is hidden without JavaScript, because a choice could not be applied.
- **Hero video from YouTube** (owner's choice over a self-hosted clip). Loaded after the `load` event and an idle callback, so the poster is the LCP element; it fades in only after the embed reports "playing" through YouTube's postMessage events, and pauses while off screen. No video with reduced motion or Save-Data. No CSP change was needed: `frame-src` already allows `youtube-nocookie.com`.
- **QR code** is drawn in `currentColor` on a transparent tile: white on the dark themes, dark on Day. A unit test decodes both polarities (jsQR's `onlyInvert` mode is broken, so the test checks that the plain pass fails and `attemptBoth` succeeds).
- **Logo** redrawn from the visiting card: Cormorant Garamond wordmark, thin rule, Poppins role line, converted to outlines with opentype.js (a one-off script, not a project dependency). Share image and favicon regenerated.
- **Fonts:** `@fontsource/cormorant-garamond` and `@fontsource/poppins` replace Newsreader and Public Sans. Latin subsets only.
- **Camera logo back in the footer** (owner's request): the v1 single-colour redraw of the original logo (spelled "LENS"), in `currentColor`. The wordmark stays in the header, where the sketch would be too fine at 18 px.
- **Real films and hero video** (owner's links, 7 Dec 2026): seven films in the Work grid and the hero video `vp4ZWqgSIaA`. Thumbnails and the hero poster are each video's own YouTube thumbnail, stored in the repo (no request to YouTube until a film is played). The brand films (Black Musk, Maggi, MuscleBlaze) are the owner's spec work, labelled "Spec ad"; a unit test keeps that label. Titles and descriptions are drafts from what each video shows, awaiting the owner's review.
- **Hiding YouTube's overlays on the hero:** the embed is drawn 25% larger than the hero, so the title bar and logo fall outside the visible area; the video fades in 3.5 s after YouTube reports "playing", because YouTube shows a pause icon for about 3 s after autoplay starts; and the script only resumes a video it paused itself, since a needless play command flashes the icon again.
- **Work slider** (owner's choice, 7 Dec 2026): pages are server-rendered in sixes (`src/lib/slider.ts`) inside a native horizontal scroller with scroll snapping, so swipe and keyboard need no script, and there is no slider library. The script adds the arrows, the dots and the reveal. The reveal on scroll overrides the taste-skill rule against scroll-linked fades on cards, at the owner's request.
- **Bug found by the Day-theme accessibility test:** the reveal's stagger delays applied to every property change, so theme colour changes on films 3 to 6 lagged up to 0.4 s. The delays are now scoped to the reveal. Accessibility tests audit the page after the reveal has finished (`tests/e2e/helpers.ts`).
- **"Filmmaker"** replaces "Cinematographer" on the site, in structured data and in the logo lockup; the hero line is "Available pan-India." (owner's request).
- **Looping Work slider** (owner's choice, 7 Dec 2026): `loopPages` fills the last page by wrapping to the first films, and a copy of page 1 (inert, hidden from screen readers, hidden without script) follows the last page so Next slides on to it and the script then jumps back to the real page 1 unseen. Rotation every `ROTATE_MS` (6 s) with a pause button, and stops on hover, focus, touch, open player, off screen and hidden tab. Repeated films on page 2 are real buttons, so they play when clicked. Tests use Playwright's clock for the timing.
- **Zoom hover** (owner's choice, 7 Dec 2026): replaces "hover changes only the brightness". The zoom is a transform on the image inside a frame with `overflow: hidden`, so layout never shifts and nothing overlaps; the caption over the picture is `aria-hidden` because the button already carries the title.
- **Photographs section** (owner's choice, 7 Dec 2026): replaces the style strip. Justified rows are pure CSS (flex-grow in proportion to each photo's shape); the CSP forbids inline styles, so each photo gets the class of the nearest of eight common shapes (`shapeFor` in `src/lib/photos.ts`) rather than its exact ratio. Each photo is a link to its large WebP (made by `getImage` at up to 2400 px), so it opens without JavaScript; the script turns the link into a viewer dialog and adds the category buttons and "Show more". No lightbox library.
- **"Photographer & Filmmaker"** (owner's choice, 7 Dec 2026): reverses the earlier "Filmmaker" only, now that photos have a section.

## 10 Dec 2026, analytics

- **Vercel Web Analytics** (owner's request): `@vercel/analytics` `<Analytics />` in `src/layouts/Base.astro`. It sets no cookies and loads `/_vercel/insights/script.js` from the site's own domain, so the Content-Security-Policy (`script-src 'self'`, `connect-src 'self'`) needed no change. Astro bundles its script into an external file, so no inline script is added. Data appears only on Vercel deployments, not in local dev or preview.
