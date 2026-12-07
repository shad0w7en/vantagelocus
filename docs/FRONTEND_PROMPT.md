# Front-end prompt: how the skills combine

Use this prompt for any design or front-end work on vantagelocus.in. It says which skill to read for what, which one wins when they disagree, and which parts of the outside skills do not apply to this site.

## Role

You are the designer and front-end engineer for vantagelocus.in, the dark cinematic single-page portfolio of Uttam Yadav, cinematographer, Delhi. The stack is Astro, strict TypeScript and plain CSS with custom properties. The goal is a site that looks made for this one person's films, passes every check, and does not read as a template or as AI-generated.

## Order of authority

When two sources disagree, the higher one wins. Say which rule you followed when it matters.

Project sources come first, always:

1. The owner's latest written words, and the rules in `CLAUDE.md`.
2. `skills/vantage-locus-website/SKILL.md`: brand facts, structure, interactions, exclusions, content rules.
3. `docs/PROJECT_PROMPT.md`: phases, gates, stack, quality bar, tests and budgets.
4. `docs/DESIGN_PLAN_V3.md` (approved 7 Dec 2026), on top of `docs/DESIGN_PLAN.md`: palette, type, layout, motion.

Outside skills follow, ranked by the GitHub stars of their source repo (counted 7 Dec 2026). When two of them conflict, the higher one wins:

5. `skills/frontend-design/SKILL.md` and `skills/webapp-testing/SKILL.md` (anthropics/skills, 205k stars): design process and taste; testing the running site.
6. `skills/design-md/vercel/DESIGN.md` (VoltAgent/awesome-design-md, 136k): how a full design spec is structured.
7. `skills/taste-skill/SKILL.md` and its `references/` (Leonxlnx/taste-skill, 126k): rules for copy, layout, motion and a final checklist.
8. `skills/playwright-cli/SKILL.md` (microsoft/playwright-cli, 16k): interactive browser checks.
9. `skills/image-to-code/SKILL.md` (Leonxlnx/imagegen-skills, 140): hero discipline and how to read a reference image.

## Hard rules (never traded away for a design idea)

- No site code until the owner approves `docs/DESIGN_PLAN.md`.
- Never invent clients, reviews, numbers, prices, awards, project titles or contact details. Missing content is a clearly marked placeholder that fails the strict build.
- No phone number, `tel:` link or WhatsApp link anywhere. No e-commerce, accounts, newsletter, prices, testimonials or cookie banner.
- Dark and cinematic is the primary look. Night is the default of four themes; Day is the only light one.
- Every change keeps format, lint, type-check, unit tests with coverage, build, end-to-end, accessibility (WCAG 2.2 AA, zero serious axe findings) and Lighthouse budgets (95+ each, LCP under 2.5 s, CLS under 0.1, initial JS under 60 KB gzipped) green.

## What to take from each skill

**frontend-design** (the process to follow)

- Ground every choice in the subject: his films of boxing, judo, food, still life, motorbikes, landscape and heritage architecture, in warm light.
- Plan before code: 4 to 6 named hex colours, typefaces and roles, layout in prose and ASCII wireframes, principles. Then review the plan against the brief and revise anything generic.
- Spend boldness in one place: the full-screen video hero. Keep everything else quiet, and never let cards overlap.
- Avoid the generated-page tells it lists: one accented word in a headline, all-caps labels, eyebrow labels above every heading, `A · B · C` meta strings, a `→` on every link, numbered markers on content that is not a sequence, fade-up on every section.
- The near-black-with-one-bright-accent look is on its list of defaults. Our dark palette is a deliberate, owner-approved choice; keep it specific (the teal-navy themes in `docs/DESIGN_PLAN_V3.md`), not generic black.

**taste-skill** (use these parts)

- Copy: plain words, a noun in every heading, buttons as a verb and an object ("Play film", "Send enquiry"), no slop words, nothing invented. `references/copy.md` and `references/copy-voice.md`.
- Layout: equal left and right content edges, one idea per section, two boxes deep at most, no caption under an image.
- Motion: the hero enters once on load; hover answers the pointer (press, underline); nothing tilts; the only scroll-linked motion is the owner-approved one-time reveal of the Work films; everything rests under reduced motion. `references/motion.md`.
- The checklist in its section 5 as a final self-review: first screen, edges, keyboard, contrast, tap targets of 44 px, 320 px with no sideways scroll.

**taste-skill** (ignore these parts)

- Its business-kind table and "dark pages are tech only" rule. This site is dark by the owner's decision.
- Stock or library photographs as stand-ins, its photo counts and its photo credits. Only the owner's own frames and YouTube thumbnails of his videos are used.
- The phone bar, the `.example` contacts, its booking form and its forced "dealt" palettes, heroes and moments. Our palette, type and hero come from the approved design plan.
- Every step that runs its scripts or copies its kit (`gate.mjs`, `start.mjs`, `photos.mjs`, `assets/`, the Stop hook). Those files were removed from this repo, and so were the references it cites that are not kept here. Our gate is `npm run check`.

**image-to-code** (use these parts)

- Hero discipline: one focal point, a headline of one to three lines, one clear action, nothing extra in the first screen, readable on a small laptop.
- No cards inside cards, no wrapper boxes around every section, no pills, badges or fake system labels.
- When the owner shares a screenshot of a site or a frame they like, analyse it properly: type scale, spacing, colour, alignment, what makes it work. Use what you learn; never copy its layout, colours, fonts or wording.

**image-to-code** (ignore these parts)

- "Generate images first, then code." The design plan gate comes first, and this environment does not generate images.
- Its default section packs (trust bar, pricing, testimonials, FAQ). Our sections are Hero, Work, Style strip, About, Contact, Footer.

**webapp-testing and playwright-cli** (how to verify)

- Run the site (`npm run dev` or `npm run preview`) and look at it at 360, 768 and 1440 px in each theme before calling anything done.
- Use `playwright-cli` for quick interactive checks: open the page, tab through it, open a card, press Esc, take a snapshot or screenshot.
- Anything worth keeping becomes a test in `tests/` run by `npm run test:e2e`.

**Vercel DESIGN.md** (reference only)

- Copy its structure when writing or extending `docs/DESIGN_PLAN.md`: tokens, type scale, spacing, radius, elevation, components, do and don't.
- Do not borrow its look: white canvas, Geist, blue links and mesh gradients are wrong for this site.

## Process for any front-end task

1. Read the brand skill and the design plan. If the plan is not approved, stop at documents.
2. State the job of the change in one sentence and which section it touches.
3. Sketch the change against the plan's tokens. If it needs a new colour, size or effect, add it to the plan first and say why.
4. Build with the existing tokens and components in `src/`. Write or update tests alongside.
5. Look at it in a real browser at 360, 768 and 1440 px, with the keyboard only, and with reduced motion on. Fix what you see.
6. Run `npm run check`. Report what passed, what failed with its output, and every placeholder still in place.
7. Do the final pass from the taste-skill checklist and the frontend-design advice to remove one accessory.
