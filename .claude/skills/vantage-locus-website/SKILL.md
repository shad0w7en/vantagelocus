---
name: vantage-locus-website
description: Use for any work on the Vantage Locus website (vantagelocus.in), a dark cinematic portfolio for Uttam Yadav, a Delhi filmmaker. Holds the brand facts, page structure, interaction rules, content rules and design direction.
---

# Vantage Locus website: brand and content brief

This file says WHAT the site is. `docs/PROJECT_PROMPT.md` says HOW to build it and in what order. Read both before planning. Write no site code until the owner approves the design plan.

Last updated 7 Dec 2026, after the owner's second brief (primary design reference and interaction requirements). Where this file and an earlier instruction disagree, this file wins.

## What the site is
A professional **filmmaker's portfolio**, not a business or e-commerce site. Visitors should be able to explore the work, watch complete videos, understand the visual style, and contact Uttam easily, with no unnecessary navigation.

## Brand facts (confirmed by the owner)
- Brand: **Vantage Locus**. Person behind it: **Uttam Yadav**, Photographer & Filmmaker (shown in full on the site; owner's choice, 7 Dec 2026, which reversed an earlier "Filmmaker" only). The portfolio leads with his films.
- Tagline: **Your Story, Our Lens.** (The old logo spells it "LENSE". The site uses "Lens".)
- Base: Delhi, India. Line to use: "Available pan-India." (owner's change, 7 Dec 2026; Delhi stays in the structured data)
- Domain: vantagelocus.in.
- Phone: not published (owner's decision, 7 Dec 2026). Enquiries come through the enquiry form, email and Instagram.
- Email: uttamyadav2403@gmail.com (public, confirmed).
- Instagram: @vantage_locus, https://www.instagram.com/vantage_locus/ (main). A second account, @uttam_visuals, belongs to the same owner; do not link it unless asked.
- YouTube channel: youtube.com/@uttamyadav-np6cl.
- Team: only Uttam for now, with friends helping. Do not claim a team, studio or office.

## Primary design reference: reilinjoey.com
The owner likes its dark cinematic theme, minimal typography, basic fonts, professional palette and clean layout. What was observed there (Dec 2026):
- A dark teal-navy page, a blurred cinematic hero with a large serif all-caps name, a short subtitle and a "View Work" button, and a simple top menu.
- Work shown as an edge-to-edge grid of 16:9 thumbnails, three across, with a centred all-caps title under each.
- A "What I'm working on" section: three portrait cards that **overlap each other**. The middle one sits raised and larger. Hovering a card lifts it above its neighbours with a soft shadow. The text inside is small and centred, with a dark-red button.
- Serif display headings with a plain sans-serif for menu and body.

**Take (updated 7 Dec 2026, design v3, owner's decision):** match its look closely: its teal-navy palette, its fonts (Cormorant Garamond and Poppins, both open-licensed and self-hosted), its full-width 16:9 work grid and its video hero. **Do not copy:** its wording, store, agency link, cookie banner, newsletter, logos or any of its content or media. Vantage Locus keeps its own logo (from the visiting card), copy and films. The exact values are in `docs/DESIGN_PLAN_V3.md`.

## Required interaction (the owner's words, summarised)
- Project cards sit in a clean, aligned grid of equal 16:9 frames and **never overlap** (owner's decision, 7 Dec 2026, replacing the earlier pop-out-and-overlap effect). Hover or keyboard focus zooms the picture slightly inside its frame and slides the title and one-line description up over the foot of the picture, with a play mark (owner's choice, 7 Dec 2026); the frame does not move or grow. On touch devices the play mark is always shown and a tap opens the player.
- **Every video project plays the complete video directly on the site** (not just a short preview). Clicking or pressing Enter on a thumbnail opens an accessible player dialog with the full video. The embed loads only on click. Hover may show a title and a play icon; it does not need to play a clip.
- **Every project links to its Instagram post or reel** where one exists ("View on Instagram"). Projects without an Instagram post simply omit the link.
- Keep the design minimal and professional. No decorative animation, no clutter, no autoplaying audio.

## Hard exclusions
No shopping cart, checkout, buy buttons or any e-commerce. No sign-up, login, account or newsletter. No cookie banner (there are no trackers). No prices. No testimonials or reviews. No studio page. No choreography.

## Structure (single page, anchored sections; keep navigation minimal)
Header: logo, links to Work, About and Contact, and an Instagram icon link that is always visible.
1. **Hero:** "Uttam Yadav", "Photographer & Filmmaker", the line "Available pan-India.", and a "View work" link. The background is a muted, looping YouTube video (owner's choice, 7 Dec 2026) over a poster still, which shows alone with reduced motion, Save-Data or no JavaScript.
2. **Work:** a well-organised thumbnail grid of video projects, 16:9, titles shown, using almost the full screen width, with no overlap, shown 6 at a time (2 rows of 3) in a looping slider that moves on its own every 6 seconds, with every page full (the list wraps to the first films), a pause button, and arrows, dots and swipe; one film at a time on phones (owner's choice, 7 Dec 2026). Each opens the full-video player. Order: spec ads first, then travel (owner's choice, 7 Dec 2026).
3. **Photographs** (owner's choice, 7 Dec 2026, replacing the style strip): category buttons (All, Travel, Portraits, Sports, Food), justified rows that keep each photo's shape, two rows shown, then "Show more" adds two rows at a time, and a viewer dialog with previous/next, arrow keys and swipe. Photos are self-hosted in `src/assets/photos/<category>/` and listed in `src/data/photos.ts`. Photos of people only with the consent of the people in them; no client or event names without the owner's say-so.
4. **About:** brief, from facts the owner supplies. One line mentions editing as a supporting skill.
5. **Contact (dedicated section):** an enquiry form (Vercel Function `api/enquiry.ts`, emailed to the owner through Resend), email (`mailto:`), an Instagram button, and an **Instagram QR code** that opens https://www.instagram.com/vantage_locus/. Generate the QR at build time as an SVG (no third-party service), and test that it decodes to that exact URL.
6. **Footer:** logo, tagline, Instagram and YouTube links.

## Decisions to confirm with the owner (defaults shown; do not block on them)
- The earlier plan had a Services page and a "Request a quote" form. The new brief reads as a portfolio with a simple contact section, so there is **no Services page**. Updated 7 Dec 2026: the owner removed the phone number and asked for an **enquiry form** (name, email, shoot, date, city, message; no budget or price field); enquiries go through the form, email and Instagram.
- Photography has its own Photographs section (owner's choice, 7 Dec 2026). Photo editing is a one-line mention in About.
- Themes (updated 7 Dec 2026): four themes in a small header menu, Night (default), Night amber, Night mono and Day. Dark and cinematic stays the primary look.

## Content rules
- Never invent clients, reviews, numbers, awards, years of experience, project titles or contact details.
- Project data lives in one typed file (see the prompt). Until the owner supplies real videos, use clearly marked placeholders that fail a strict production build, so a placeholder cannot ship.
- Do not reuse photos or video from Instagram or YouTube unless the owner supplies the files or the YouTube links; the player embeds from YouTube, and thumbnails come from the owner's own exported frames or YouTube's thumbnail for that video.
- Copy: plain, specific, active voice, sentence case. No filler such as "capturing moments" or "where stories come alive".

## Design direction (the owner approves the plan before any build)
- Follow the `frontend-design` skill in this folder: write a compact design plan (named hex palette, type, layout with ASCII wireframes, principles), review it against the brief, revise anything generic, then build.
- The owner's feed shows boxing and judo action, food, still life, motorbikes, landscape and heritage architecture, so the layout must handle portrait and landscape media without bad crops.
- The palette is the owner's own and is not the old logo's sage green and brown.

## Logo
Only a raster logo exists today (`assets/brand/logo-original.png`, camera line sketch plus script wordmark on green). Make a clean single-colour SVG (strokes and fills use `currentColor`) with the tagline spelled "Lens", and a small "VL" mark for the favicon. The owner may accept an improved redraw; keep the idea recognisable but do not use the old green and brown.

## Missing from the owner (use placeholders, do not block)
- The list of video projects: title, YouTube link for the full video, Instagram post or reel link, a thumbnail or a frame, a one-line description.
- The hero still or clip, and the photos for the Photographs section.
- About-page facts and the owner's own words for the style paragraph.
- Hosting account and domain registrar details.
