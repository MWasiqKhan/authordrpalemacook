# Dr. Palema Cook — Author Website (Next.js)

Next.js 16 (App Router) + React 19 + TypeScript. All pages are static (prerendered).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## How it is built

The design lives in the static UI in the sibling `ui` folder (`../ui/src/*.html` → `../ui/build/build.mjs` → `../ui/*.html`, `../ui/css/style.css`).
`scripts/from-static.mjs` ports those pages into `app/**/page.tsx`, `components/Sprite.tsx`, `components/SiteFooter.tsx`,
`app/globals.css` and `public/images`, so both versions stay identical.

After changing the static site: `node ../ui/build/build.mjs && node scripts/from-static.mjs`

Hand-written files: `app/layout.tsx` (fonts, metadata), `components/SiteHeader.tsx`, `components/Effects.tsx`
(scroll reveal, leaves, reviews slider, book tilt), `components/SentForm.tsx`, `lib/site.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/not-found.tsx`.

## Before launch

- Set the live domain in `lib/site.ts` (`url`) — used by metadata, sitemap and robots.
- Newsletter/contact forms only show a thank-you message; connect them to an email service.
- Testimonials (Sarah M., James R., Angela T.) are placeholders.
