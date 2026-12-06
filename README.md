# Vantage Locus website

Source for vantagelocus.in, the cinematographer portfolio of Uttam Yadav.
Read `docs/PROJECT_PROMPT.md` and `docs/DESIGN_PLAN.md` first.

## Status

Phase 3 done: project, tooling, CI and a passing test harness. Pages are built in Phase 4. `src/pages/index.astro` is a bare shell until then.

## One manual step

My tools cannot write into `.github`. Move `ci/ci.yml` to `.github/workflows/ci.yml` yourself so GitHub runs the checks on every pull request. (Delete the empty `ci` folder afterwards.)

## Requirements

Node 20 or newer.

## Commands

```
npm install                 install dependencies (first time)
npx playwright install      download test browsers (first time)
npm run dev                 local dev server
npm run build               production build plus the post-build guard
npm run build:strict        same, but fails while any placeholder remains
npm run check               format check, lint, type-check, unit tests with coverage, build, e2e
npm run test                unit tests
npm run test:coverage       unit tests with the coverage gate
npm run test:e2e            browser tests (desktop and mobile)
npm run lighthouse          Lighthouse audit of the built site
```

## Adding a film

Open `src/data/projects.ts`, add one block, save. Set `placeholder: false` (or remove the field) on real entries.

## Layout

```
src/lib/        pure, tested logic (urls, schema, QR, contrast, forbidden words, site facts)
src/data/       the film list
src/styles/     design tokens and base CSS
src/layouts/    page shell
src/pages/      pages
public/         static files, security headers, robots.txt
tests/unit/     Vitest tests (coverage gate: 90% on src/lib, 80% overall)
tests/e2e/      Playwright tests (smoke and accessibility)
scripts/        post-build guard
ci/             CI workflow to move into .github/workflows/
docs/           prompt, design plan, open items, decisions log
skills/         project skill files
assets/brand/   logo files
```
