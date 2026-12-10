# Handover: running and updating vantagelocus.in

## First run (Windows)

```
npm install
npx playwright install chromium
npm run dev          # http://localhost:4321
npm run check        # format, lint, types, unit tests + coverage, build, browser tests
```

Move `ci/ci.yml` to `.github/workflows/ci.yml` once the folder is a git repository.

## Add a film

1. Put the thumbnail (16:9, JPG/PNG/WebP, at least 1200 px wide) in `src/assets/frames/`.
2. Add an entry to `src/data/projects.ts`:
   - `slug` (lowercase, hyphens), `title`, `category`, `description` (one or two lines)
   - `youtubeId`: the 11 characters after `v=` in the YouTube link (the full film)
   - `instagramUrl`: the reel or post link, or leave it out when there is none
   - `thumbnail: { file: 'name.jpg', alt: 'what the frame shows' }`
   - `order`, and remove `placeholder: true`
3. Delete the sample entries when real ones are in.

The grid, the player, deep links (`/#work/<slug>`) and the Instagram button update on their own. Bad ids or links fail the build with a clear message.

## Replace the hero, photos and About text

- Hero video: in `src/data/content.ts`, set `hero.video` to `{ youtubeId: 'xxxxxxxxxxx' }`, the 11 characters after `v=` in the YouTube link. Add `start` and `end` in seconds to loop only that stretch. The video is muted, has no controls, and fades in only once it plays; the poster still shows until then, and alone for visitors who ask for reduced motion or less data.
- Hero image: `src/assets/hero/` (one poster, ideally a frame from the hero video).
- Photos: put each file in `src/assets/photos/<category>/` (full-size JPGs are fine; the build makes AVIF and WebP at several sizes) and add one line per photo to `src/data/photos.ts` with its category (Travel, Product or Events), alt text and an optional caption, in the order they should appear. Delete the placeholder lines and files, and set `placeholder: false`. A new category goes in `PHOTO_CATEGORIES` in `src/lib/photos.ts`. Event photos: only with the consent of the people in them.
- Text and file names: `src/data/content.ts`. Remove `placeholder: true` from each section when real.

## Contact details

All in `src/lib/site.ts` (email, Instagram, YouTube). The phone number is deliberately not published, and the build fails if a phone number, `tel:` or WhatsApp link appears. The QR code is generated from the Instagram URL at build time; nothing else to do.

## Go-live check

`npm run build:strict` fails while any placeholder remains. When it passes, the site contains no sample content. Also replace `public/og-image.png` if you want a different share picture.

## Deploy

Vercel, connected to the GitHub repository `shad0w7en/vantagelocus`. Every push to `main` deploys; `vercel.json` sets the build (`npm run build`, output `dist`) and the security headers.

Enquiry form: set `RESEND_API_KEY` in Vercel (Project > Settings > Environment Variables), then redeploy. Optional: `ENQUIRY_TO` (defaults to the owner's email) and `ENQUIRY_FROM`. Until `vantagelocus.in` is verified in Resend, the sender is Resend's shared address, which only delivers to the email the Resend account was created with.

Domain: `vantagelocus.in` is registered at Hostinger. Add the domain in Vercel (Project > Settings > Domains) and copy the DNS records Vercel shows into Hostinger's DNS zone.

## Good to know

- Night is the default theme regardless of the visitor's device setting. The theme menu (header, right) offers Night, Night amber, Night mono and Day, and remembers the choice on that device.
- No cookies or trackers. Visits are counted with Vercel Web Analytics (cookie-less, no personal data, served from the site's own domain); see the numbers in Vercel under Project > Analytics. YouTube is loaded from the privacy-friendly youtube-nocookie domain: the hero background video after the page has loaded (not for visitors who ask for reduced motion or less data), and a film's player only after a visitor clicks it.
- Structured data lists the person only. Per-film video data is left out because it needs upload dates.
- Browser scripts (player, theme, header) are tested in the browser suite rather than counted in unit coverage.
- Scripts are never inlined, because the security policy allows only script files; the build fails if one slips in.

## Still needed from you

Review the drafted film titles and descriptions in `src/data/projects.ts`; an Instagram reel or post link for each film that has one.
