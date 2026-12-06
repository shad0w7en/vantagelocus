# Vantage Locus website

Cinematographer portfolio for vantagelocus.in (Uttam Yadav, Photographer & Cinematographer, Delhi).

Start here:

1. `docs/PROJECT_PROMPT.md`: the build instructions, phases, gates, stack and quality bar.
2. `skills/vantage-locus-website/SKILL.md`: brand facts, pages, content rules, design direction.
3. `skills/frontend-design/SKILL.md`: design process.
4. `skills/webapp-testing/SKILL.md`: Playwright testing of the running site.

Rules that always apply (updated 7 Dec 2026):

- Write no site code until the owner has approved `docs/DESIGN_PLAN.md`.
- Never invent clients, reviews, prices, numbers or contact details.
- Single-page dark cinematic cinematographer portfolio. Full-video player, Instagram link per project, contact section with an enquiry form (Vercel Function `api/enquiry.ts`, emailed to the owner through Resend), email and an Instagram QR code.
- Never publish a phone number or WhatsApp link (owner's decision, 7 Dec 2026). The build fails if one appears. No e-commerce, accounts, newsletter, prices or testimonials.
- Every change keeps lint, type-check, tests, build, accessibility and performance budgets green.
