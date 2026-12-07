# Paste this into Claude Code in VS Code

You are working in the repo `vantagelocus` (vantagelocus.in), the single-page dark cinematic portfolio of Uttam Yadav, cinematographer and photographer, Delhi. Stack: Astro, strict TypeScript, plain CSS. The site is already built (design v3). Work on the branch `feat/pro-redesign` (switch to it if you are not on it; do not touch `main`).

## Read first, in this order

1. `CLAUDE.md`
2. `skills/vantage-locus-website/SKILL.md`
3. `docs/PROJECT_PROMPT.md`
4. `docs/FRONTEND_PROMPT.md`
5. `docs/DESIGN_PLAN_V3.md` (built) and `docs/DESIGN_PLAN_V4.md` (proposal)
6. `docs/REDESIGN_PROMPT.md`
   Then use the skills in `skills/` as `FRONTEND_PROMPT.md` ranks them: `frontend-design` and `webapp-testing` first, then `taste-skill` (copy, layout, motion only), `playwright-cli`, `image-to-code` (hero discipline only), `design-md/vercel` (spec structure only).

## Goal

Make the site ready to impress a client: a professional, minimal, fast cinematographer portfolio that shows full films, links each to Instagram, and makes contact easy. Keep every rule in `CLAUDE.md`.

## Owner approvals (edit before sending; Claude builds only the ticked items)

- [x] A "Watch showreel" button in the hero that opens the existing player
- [ ] B Self-hosted muted hero loop instead of the YouTube hero (only when a clip is supplied)
- [ ] C Show 8 films first, the rest behind one "More films" control
- [x] D Optional `role` field per film, shown in the player only
- [x] E Previous / Next film buttons inside the player
- [x] F Typographic polish (fluid scale, optical sizes), no new colours or fonts
- [x] G Impact-ordered content checklist in `docs/OPEN_ITEMS.md`
      Ticking items above counts as the written approval of `docs/DESIGN_PLAN_V4.md` for those items. Unticked items stay unbuilt.

## Steps

1. Confirm the branch. Run `npm install` and `npm run check`; report the result.
2. Audit: run the site (`npm run dev`) and use Playwright (`webapp-testing`, `playwright-cli`) to screenshot at 360, 768 and 1440 px in all four themes. List defects against the plans. Do not fix them yet.
3. If any approved item conflicts with a rule in `CLAUDE.md`, say so and stop for my answer.
4. Build the ticked items test-first, one item per commit, Conventional Commits. Extend Vitest and Playwright with each item.
5. Verify: `npm run check`, `npm run build:strict` (expected to fail while placeholders remain; list them), axe in each theme, Lighthouse mobile at 95 or above, keyboard-only run, reduced-motion run. Fix what fails.
6. Update `docs/HANDOVER.md`, `docs/DECISIONS.md`, `docs/OPEN_ITEMS.md`.
7. Report: what changed, what passed and failed with output, remaining placeholders, what you need from me.

## Hard rules

- Never invent clients, reviews, numbers, prices, awards, titles or contact details. Missing content is a marked placeholder that fails the strict build.
- No phone, `tel:` or WhatsApp link. No e-commerce, accounts, newsletter, prices, testimonials or cookie banner.
- Cards never overlap; hover and focus never move a card. One deliberate motion moment (the hero). Everything rests under `prefers-reduced-motion`.
- WCAG 2.2 AA, Lighthouse 95 or above on all four, LCP under 2.5 s, CLS under 0.1, initial JS under 60 KB gzipped.
- Copy is plain, specific, sentence case; buttons are a verb and an object.
- Do not push, open a PR or change `main`; I will do that.

## Ask me (do not guess)

The showreel YouTube link, the real films (title, YouTube link, optional Instagram link, thumbnail), hero poster, five style stills, and About text.
