# Open items (Phase 0)

Updated 7 Dec 2026. Nothing here blocks the design plan. Everything missing is built as a marked placeholder and fails a strict production build, so it cannot ship by accident.

## Decisions taken (owner said "go" to the defaults)

1. No Services page. Enquiries go through an enquiry form, email and Instagram (updated 7 Dec 2026: phone and WhatsApp removed, form added).
2. Photography and photo editing appear as one supporting line in About, not as a section or gallery.
3. Dark is the primary design. Updated 7 Dec 2026: four themes (Night default, Night amber, Night mono, Day).

## Confirmed facts

- Brand Vantage Locus, owner Uttam Yadav, Photographer & Cinematographer, Delhi.
- Tagline "Your Story, Our Lens." Base line "Based in Delhi, shooting across India."
- Phone: not published (owner's decision, 7 Dec 2026). Email uttamyadav2403@gmail.com. Instagram @vantage_locus. YouTube channel youtube.com/@uttamyadav-np6cl.
- Domain vantagelocus.in is owned.

## Needed from the owner

| Item                                                                                                                                           | Needed for           | Placeholder until then                                       |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------ |
| List of video projects: title, one-line description, category, **YouTube link to the full video**, Instagram post or reel link if there is one | Work grid and player | 6 marked sample cards                                        |
| A thumbnail frame per project (exported still, 16:9, at least 1600 px wide)                                                                    | Work grid            | YouTube's own thumbnail for that video, if the owner prefers |
| Hero: the YouTube link of the background video (plus start and end times if only part should loop), and a poster still (at least 2400 px wide) | Hero                 | Flat colour with a marked placeholder label                  |
| 4 to 5 portrait stills that show the visual style                                                                                              | Style strip          | Marked placeholders                                          |
| Two or three sentences, in the owner's words, about how he shoots                                                                              | Style strip          | Marked placeholder text                                      |
| About facts: background, what he shoots, gear he is comfortable naming                                                                         | About                | Marked placeholder text                                      |
| Hosting account (Vercel) and a Resend account (enquiry emails), and the registrar where vantagelocus.in is held                                | Deploy               | None                                                         |
| A Git hosting account (GitHub) for the repository and CI                                                                                       | Build and CI         | None                                                         |

## Known notes

- The old logo spells the tagline "LENSE". The new SVG says "LENS".
- The Instagram profile page could not be opened without a login, so the "Reviews" highlight was not read. No testimonials are used.
- The reference site is reilinjoey.com. Its look is taken only as inspiration; see `docs/DESIGN_PLAN.md` for what is deliberately different.
- Email is public on the page, as the owner confirmed. Expect some spam. The enquiry form has a honeypot field and server-side checks.

## Status after build

- Site built, tested and audited (Lighthouse 100 on all four categories, LCP 1.0 s, CLS 0, page scripts about 1.8 KB gzipped).
- Remaining items are content only; see HANDOVER.md, 'Still needed from you'.
