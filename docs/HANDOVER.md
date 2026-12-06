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

## Replace the hero, style stills and About text

- Images: `src/assets/hero/` (one) and `src/assets/style/` (exactly five).
- Text and file names: `src/data/content.ts`. Remove `placeholder: true` from each section when real.

## Contact details

All in `src/lib/site.ts` (email, Instagram, YouTube). The phone number is deliberately not published, and the build fails if a phone number, `tel:` or WhatsApp link appears. The QR code is generated from the Instagram URL at build time; nothing else to do.

## Go-live check

`npm run build:strict` fails while any placeholder remains. When it passes, the site contains no sample content. Also replace `public/og-image.png` if you want a different share picture.

## Deploy

Cloudflare Pages or Netlify (both free for this): connect the repository, build command `npm run build`, output folder `dist`. The security headers in `public/_headers` are applied automatically on both. Then point `vantagelocus.in` at the host using the DNS records the host shows; the registrar login is yours.

## Good to know

- Dark is the default theme regardless of the visitor's device setting; the toggle remembers the choice on that device.
- No cookies, trackers, or analytics. The YouTube player loads only after a visitor clicks a film, from the privacy-friendly youtube-nocookie domain.
- Structured data lists the person only. Per-film video data is left out because it needs upload dates.
- Browser scripts (player, theme, header) are tested in the browser suite rather than counted in unit coverage.
- Scripts are never inlined, because the security policy allows only script files; the build fails if one slips in.

## Still needed from you

Real films (title, YouTube link, optional Instagram link, thumbnail), hero image, five style stills, About text, domain registrar and hosting accounts.
