# Obra de Adulam

Church website for Obra de Adulam (Richmond, CA) — React (Create React App) + Tailwind CSS.

## Pages

- `/` — Immersive homepage
- `/about` — Beliefs and mission
- `/prayer` — Prayer request form
- `/donate` — Giving (Zelle + in person)
- `/ayuda-al-necesitado` — Ayuda al Necesitado ministry page
- `/visit` — Location, hours, contact form
- `/events` — Events list and detail pages

## Local development

```bash
npm install
cp .env.example .env   # then add YOUTUBE_API_KEY locally (never commit)
npm run dev
```

That starts the React app on port `3847` and the media API on `3851`.

Production build:

```bash
npm run build
```

`prebuild` refreshes `public/sitemap.xml` and `public/robots.txt`.

## Production checklist

1. Set **server-only** secrets in Netlify (or your host). Never use `REACT_APP_` for YouTube:
   - `YOUTUBE_API_KEY`
   - optional: `YOUTUBE_CHANNEL_ID`, `YOUTUBE_WORSHIP_PLAYLIST_ID`
2. Restrict the YouTube API key in Google Cloud to your production domains / Netlify function IPs.
3. Configure EmailJS public keys via `REACT_APP_EMAILJS_*` if contact/prayer forms should send mail (see `SETUP.md`). Without them, forms show a clear error state.
4. Point the custom domain to Netlify and confirm `https://obradeadulam.org` matches the canonical URL in SEO tags / sitemap.
5. Submit `https://obradeadulam.org/sitemap.xml` in Google Search Console.
6. Verify social previews with [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) / [Twitter Card Validator](https://cards-dev.twitter.com/validator) using absolute `og:image` URLs.

Optional EmailJS / YouTube credentials go in a local `.env` (see `SETUP.md` and `MEDIA_SETUP.md`). The site falls back to sample media when YouTube is unset.

## Design system

- Colors: deep navy (`ink`), ocean blue, warm sand/paper neutrals, brass accent
- Type: Cormorant Garamond (display) + Outfit (UI/body)
- Motion: CSS scroll-reveal with `prefers-reduced-motion` support

Source import: [jomorales9375/obra-de-adulam](https://github.com/jomorales9375/obra-de-adulam).
