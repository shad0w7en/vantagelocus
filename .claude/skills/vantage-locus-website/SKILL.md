---
name: vantage-locus-website
description: Use for any work on the Vantage Locus website (vantagelocus.in), a Delhi photography, cinematography and editing brand run by Uttam Yadav. Holds the brand facts, page map, content rules and design direction.
---

# Vantage Locus website: brand and content brief

This file says WHAT the site is. `docs/PROJECT_PROMPT.md` says HOW to build it and in what order. Read both before planning. Write no site code until the owner approves the design plan.

## Brand facts (confirmed by the owner)
- Brand: **Vantage Locus**. Person behind it: **Uttam Yadav**, Photographer & Cinematographer.
- Tagline: **Your Story, Our Lens.** (The original logo spells it "LENSE". The site uses "Lens", as on Instagram.)
- Base: Delhi, India. Line to use: "Based in Delhi, shooting across India."
- Domain: vantagelocus.in.
- Phone: not published (owner's decision, 7 Dec 2026). Enquiries come through the enquiry form, email and Instagram.
- Email: uttamyadav2403@gmail.com (published publicly, confirmed).
- Instagram: @vantage_locus (main). A second account, @uttam_visuals, belongs to the same owner and points to the first; do not link it unless asked. YouTube channel: youtube.com/@uttamyadav-np6cl.
- Team: only Uttam for now, with friends helping. Write copy in a way that still works when a team is added. Do not claim a team, a studio or an office.

## Services (exactly four)
1. Photography
2. Cinematography
3. Video editing
4. Photo editing

Choreography was removed: it was a mix-up with cinematography. There is no Studio page and no studio rental.

## Pages (exactly five)
1. **Home:** opens with the work, not a slogan: a full-bleed hero (reel or the strongest still), the four services, a few featured projects, and a "Request a quote" call to action.
2. **Work:** one grid, filterable by Photography, Cinematography, Editing. Each project opens to a detail view with stills or an embedded video. Editing items can use a before/after slider (photo) or raw-next-to-final (video).
3. **Services:** the four services: what the client gets and how a project runs. No prices.
4. **About:** who Uttam is, from facts the owner supplies, in plain first-person or "Vantage Locus" voice.
5. **Contact / Request a quote:** form (name, phone or WhatsApp, service, shoot date, city, optional budget range, message), WhatsApp button, email, Instagram, YouTube.

## Content rules
- No prices anywhere. The call to action is "Request a quote".
- No testimonials or reviews section. The owner has none. Do not invent clients, reviews, numbers, awards, years of experience or project names.
- Work items come from files the owner supplies. Until then, use placeholders that are clearly marked and that fail a strict production build, so a placeholder cannot ship by accident.
- Do not reuse photos from Instagram unless the owner supplies the files.
- Copy: plain, specific, active voice, sentence case. Buttons say what happens ("Request a quote", "Send enquiry"). No filler such as "capturing moments" or "where stories come alive".

## Design direction (propose in the plan; owner approves)
- Brand identity is a camera line-sketch logo with a script wordmark. The owner said NOT to reuse the logo's sage-green and brown theme. Choose a fresh palette for the site.
- Both a dark theme and a light theme, with a visible toggle. Default to the visitor's device setting and remember their choice.
- The work is the star. Photos and video carry the colour; the interface stays quiet.
- The owner's one reference is reilinjoey.com: a dark cinematic filmmaker site with a full-screen video hero and an edge-to-edge 16:9 thumbnail grid with centred titles. Take the full-bleed hero and the clean edge-to-edge grid. Do not copy its template feel, layout details or any of its content. It also has a store, which Vantage Locus does not.
- Follow the `frontend-design` skill in this folder: write a compact design plan (palette as named hex values, type, layout with ASCII wireframes, principles), review it against the brief, revise anything generic, and only then build.
- The owner's feed shows boxing and judo action, food, still life, motorbikes, landscape and heritage architecture. The layout must handle portrait and landscape media without bad crops.

## Logo
The only logo today is `assets/brand/logo-original.png`, a raster image on a green background. Make a clean single-colour SVG (stroke and fill use `currentColor`, so one file works in both themes), with the tagline spelled "Lens". Optionally add a small "VL" mark for the favicon. The owner may accept an improved redraw; keep the idea (camera sketch plus script wordmark) recognisable.

## Missing from the owner (use placeholders, do not block)
- Final photos and videos (15 to 20 stills, 2 or 3 videos).
- About-page facts.
- The form-to-email service key (Web3Forms or similar).
- The hosting account and domain registrar details.
