# Decisions log

## 7 Dec 2026, Phase 3

- **Build and test location:** the project is developed and verified outside the Windows folder, and only source files are copied in. Reason: installing packages from a Linux environment into a Windows folder creates Linux-only binaries that will not run on Windows. Run `npm install` once in the folder on Windows.
- **ESLint 9, not 10:** `eslint-plugin-jsx-a11y` does not support ESLint 10 yet, and `eslint-plugin-astro` 3.x requires it. Used ESLint 9 with `eslint-plugin-astro` 1.x. Revisit when jsx-a11y supports ESLint 10.
- **Strict build:** `npm run build:strict` fails while any project has `placeholder: true`, and the post-build guard also fails on placeholder text. Verified: it exits with code 1 today, as intended.
- **Post-build guard:** `scripts/check-dist.ts` reuses the same TypeScript rules as the unit tests (no duplicated word lists). It checks forbidden terms, `lang="en-IN"` and image alt text on every built page.
- **Playwright preview server:** Astro 7's `preview` can detach into the background in some environments, which makes Playwright think it exited. The config uses `--ignore-lock` to keep it in the foreground.
- **Security headers:** `public/_headers` (read by Cloudflare Pages and Netlify) sets a strict Content-Security-Policy with no `unsafe-inline`. Stylesheets are never inlined (`build.inlineStylesheets: 'never'`). The theme-without-flash script in Phase 4 must be an external file or use a hash, not an inline script.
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
- **Enquiry form** (`src/components/EnquiryForm.astro`): plain HTML handled by **Netlify Forms**, chosen over Cloudflare because it needs no server code, no extra service and no script on the page. Required: name, email, message. Optional: what the shoot is, date, city. No budget or price field. Honeypot `bot-field` plus Netlify's spam filter. Success page `/thanks/` (noindex).
- **CSP** `form-action` changed from `'none'` to `'self'` so the form can post to the site itself.
- **Host:** Netlify (`netlify.toml`: build `npm run build`, publish `dist`, Node 22 to match CI). Domain stays registered at Hostinger; DNS points to Netlify.
- **Git history** rebuilt into one clean first commit before the first push, so the number never reached GitHub.

## Build decisions

- Dark default regardless of OS setting; light is a toggle.
- No VideoObject structured data (no upload dates yet).
- Scripts never inlined (CSP); enforced by the post-build audit.
- Lighthouse runs on the home page only; the 404 page is intentionally not indexable.
