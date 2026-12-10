# Vantage Locus website

Filmmaker portfolio for vantagelocus.in (Uttam Yadav, Photographer & Filmmaker, Delhi).

Start here:

1. `docs/PROJECT_PROMPT.md`: the build instructions, phases, gates, stack and quality bar.
2. `skills/vantage-locus-website/SKILL.md`: brand facts, pages, content rules, design direction.
3. `skills/frontend-design/SKILL.md`: design process.
4. `skills/webapp-testing/SKILL.md`: Playwright testing of the running site.
5. `docs/FRONTEND_PROMPT.md`: how the skills below combine for front-end work, and which parts of each to ignore.

Reference skills, highest priority first. The project's own rules (this file, the brand skill, `docs/PROJECT_PROMPT.md`, the approved `docs/DESIGN_PLAN.md`) always win. When two outside skills conflict, the one from the repo with more GitHub stars wins (counted 7 Dec 2026):

1. `skills/frontend-design` and `skills/webapp-testing` (anthropics/skills, 205k stars).
2. `skills/design-md/vercel/DESIGN.md` (VoltAgent/awesome-design-md, 136k): an example of a complete design spec. Use its structure, not its look (white canvas, Geist, mesh gradients).
3. `skills/taste-skill` (Leonxlnx/taste-skill, 126k): copy, layout and motion rules. Trimmed to SKILL.md plus the copy, layout and motion references; its scripts, assets and checker were removed, so ignore the steps that run them, its business-kind table (it would forbid our dark page), stock-photo stand-ins and phone bar.
4. `skills/marketingskills` (coreyhaines31/marketingskills, 65.6k, counted 10 Dec 2026): SEO. Only `seo-audit` (technical and on-page audit), `schema` (structured data) and `ai-seo` (AI search, `llms.txt`) were copied. Ignore its product-marketing context file, its paid tools and its evals. Its local-SEO advice to publish a phone number or address does not apply here.
5. `skills/playwright-cli` (microsoft/playwright-cli, 16k): interactive browser checks with `playwright-cli` (install with `npm i -g @playwright/cli`). Supplements the Playwright test suite.
6. `skills/image-to-code` (Leonxlnx/imagegen-skills, 140): hero minimalism, anti-clutter and how to analyse a reference image. Ignore its "generate images first, then code" order; the design plan gate comes first.

Rules that always apply (updated 7 Dec 2026):

- Write no site code until the owner has approved `docs/DESIGN_PLAN.md`.
- Never invent clients, reviews, prices, numbers or contact details.
- Single-page dark cinematic filmmaker portfolio. Full-video player, Instagram link per project, contact section with an enquiry form (Vercel Function `api/enquiry.ts`, emailed to the owner through Resend), email and an Instagram QR code.
- Never publish a phone number or WhatsApp link (owner's decision, 7 Dec 2026). The build fails if one appears. No e-commerce, accounts, newsletter, prices or testimonials.
- Every change keeps lint, type-check, tests, build, accessibility and performance budgets green.
