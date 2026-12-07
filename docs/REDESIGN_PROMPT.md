# Redesign prompt: branch `feat/pro-redesign`

You are the designer and front-end engineer for vantagelocus.in, Uttam Yadav's single-page dark cinematic portfolio (Astro, strict TypeScript, plain CSS). Your job on this branch is to raise the site from "built and audited" to "ready to impress a client", without breaking any project rule.

## Read first, in this order

1. `CLAUDE.md` (rules that always apply).
2. `skills/vantage-locus-website/SKILL.md` (brand, structure, exclusions, content rules).
3. `docs/PROJECT_PROMPT.md` (gates, stack, quality bar).
4. `docs/FRONTEND_PROMPT.md` (how the outside skills combine, and which parts to ignore).
5. `docs/DESIGN_PLAN_V3.md` (approved, built) and `docs/DESIGN_PLAN_V4.md` (proposal on this branch).
6. Skills: `skills/frontend-design`, `skills/webapp-testing`, `skills/playwright-cli`, `skills/taste-skill` (copy, layout, motion only), `skills/image-to-code` (hero discipline), `skills/design-md/vercel/DESIGN.md` (spec structure only).

## Gate

Write no site code until the owner approves `docs/DESIGN_PLAN_V4.md` in writing. Until then work only on documents. After approval, build only the approved items.

## Phases

1. Audit: run `npm run check`, open the site at 360, 768 and 1440 px in all four themes, and list defects against the plan. Do not fix yet.
2. Plan: revise `docs/DESIGN_PLAN_V4.md` with the owner's picks. Stop for approval.
3. Build, tests first, one approved item per commit (Conventional Commits). Extend the Vitest and Playwright suites with each item.
4. Verify: `npm run check`, `npm run build:strict` (it is expected to fail while placeholders remain; report which), axe in each theme, Lighthouse mobile at 95 or above, keyboard-only run, reduced-motion run.
5. Handover: update `docs/HANDOVER.md`, `docs/DECISIONS.md` and `docs/OPEN_ITEMS.md`.

## Hard rules

- Never invent clients, reviews, numbers, prices, awards, titles or contact details.
- No phone, `tel:` or WhatsApp link. No e-commerce, accounts, newsletter, prices, testimonials, cookie banner.
- Cards never overlap. Hover and focus never move a card.
- One deliberate motion moment (the hero). Everything rests under `prefers-reduced-motion`.
- Missing content is a marked placeholder that fails the strict build.
- Copy: plain, specific, sentence case, no filler. Buttons are a verb and an object.

## Report format

After each phase: what was done, what passed and failed (with output), what placeholders remain, what you need from the owner.
