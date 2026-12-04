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

## Rollback

```bash
# From a machine with repo access — reset production to the backup tip
# (prefer Netlify "Publish deploy" of the backup commit if available)
git checkout main
git reset --hard cursor/backup-production-20251203-ae10
git push --force-with-lease origin main   # only if you intentionally roll back
```

Prefer using the Netlify UI “Deploys” list to republish the last known-good production deploy when possible (no force-push required).

## Do not

- Create a second Netlify site
- Change custom domain or DNS records
- Commit `.env` or paste API keys into chat/git
- Merge to `main` until the Deploy Preview is approved
