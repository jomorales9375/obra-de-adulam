# Deployment guide — Obra de Adulam (existing Netlify + domain)

This redesign deploys to the **existing** Netlify site that already serves the church domain. Do **not** create a new Netlify project or change DNS.

## Verified source of truth

| Item | Value |
|---|---|
| GitHub repository | `jomorales9375/obra-de-adulam` |
| Production branch | `main` |
| Production backup branch | `cursor/backup-production-20251203-ae10` |
| Preview branch | `cursor/redesign-preview-ae10` |
| Hosting | Existing Netlify project (same domain) |

## What changed for Netlify

- Added `netlify.toml` (build `npm run build`, publish `build`, Node 20, SPA redirects, security headers).
- Added `netlify/functions/media.js` for YouTube media (server-side only).
- EmailJS still reads the **same** browser env names:
  - `REACT_APP_EMAILJS_SERVICE_ID`
  - `REACT_APP_EMAILJS_TEMPLATE_ID`
  - `REACT_APP_EMAILJS_PUBLIC_KEY`
- New **server-only** env vars (Functions):
  - `YOUTUBE_API_KEY` (required for live media)
  - `YOUTUBE_CHANNEL_ID` (optional; defaults in code)
  - `YOUTUBE_WORSHIP_PLAYLIST_ID` (optional; defaults in code)
  - `YOUTUBE_SERVICES_PLAYLIST_ID` (optional; defaults to channel uploads)
  - `YOUTUBE_TESTIMONIALS_PLAYLIST_ID` (optional; Ayuda al Necesitado testimonial playlist. Leave unset to keep the gallery in its empty state.)

## Safe rollout process

### 1. Backup (already created)

Branch `cursor/backup-production-20251203-ae10` pins the current live `main` commit so you can roll back by redeploying that branch / reverting the merge.

### 2. Deploy Preview (review before production)

1. Open the pull request from `cursor/redesign-preview-ae10` → `main`.
2. Netlify will build a **Deploy Preview** URL (linked on the PR). Review that URL — it does **not** replace the live domain.
3. In Netlify → Site settings → Environment variables, confirm EmailJS vars are still present, then **add** the YouTube server vars (especially `YOUTUBE_API_KEY`). Apply them to Deploy Previews as well if you want live media on the preview.
4. Check: homepage, visit/prayer forms, donate, events, YouTube sections, mobile layout.

### 3. Production publish (only after your approval)

1. Merge the PR into `main` (or tell the agent to merge after you approve).
2. Netlify production deploy runs automatically from `main`.
3. Domain / DNS stay unchanged.
4. If anything is wrong: redeploy the backup branch commit, or revert the merge on `main`.

## Production release (2026-12-04)

- Approved redesign merged to `main` and published on existing Netlify site `obra-de-adulam`.
- Live URL unchanged: `https://obradeadulam.com` (custom domain preserved; DNS not modified).
- Backup branch preserved: `cursor/backup-production-20251203-ae10` @ `a4044c0`.
- Env vars preserved (names only): `REACT_APP_EMAILJS_*`, `YOUTUBE_*`.
- Post-merge fix: `public/_redirects` places forced `/api/media/*` proxies **before** the SPA catch-all so git-triggered builds keep YouTube feeds on the church domain.

## Rollback

**Preferred (Netlify UI, no git force-push):**  
Site → Deploys → open a known-good production deploy → **Publish deploy**.

**From backup branch tip (`a4044c0`):**

```bash
# Option A — Netlify CLI (keeps git history; republishes backup build)
git checkout cursor/backup-production-20251203-ae10
netlify deploy --prod --dir=build   # after npm ci && npm run build

# Option B — restore main to backup tip (destructive; only if intentional)
git checkout main
git reset --hard cursor/backup-production-20251203-ae10
git push --force-with-lease origin main
```

After any rollback, confirm `/api/media/services` and `/api/media/worship` return JSON (not HTML).

## Testimonial playlist for Ayuda al Necesitado

1. Open the unlisted playlist on the church YouTube channel and copy the playlist URL.
2. From that URL, copy the value after `list=`. Stop before any following `&`. That value is the playlist ID. You can also paste the full playlist URL; the server accepts either form.
3. In Netlify, open the existing site `obra-de-adulam`, then Site configuration → Environment variables.
4. Add `YOUTUBE_TESTIMONIALS_PLAYLIST_ID` with the playlist ID. Do not prefix the name with `REACT_APP_`. Keep the existing `YOUTUBE_API_KEY`.
5. Enable the variable for Deploy Previews and Production, or for the contexts that should show the videos.
6. Redeploy the preview or site so the media function can read the new value. After that, newly added playlist videos appear after the 45-minute cache refresh.

Until this variable is set, the testimonial gallery stays in its empty state.

## Do not

- Create a second Netlify site
- Change custom domain or DNS records
- Commit `.env` or paste API keys into chat/git
- Merge to `main` until the Deploy Preview is approved
