const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const { handleAction } = require('./shopifyStorefront');
const {
  DEFAULT_CONFIG,
  getServicesMedia,
  getWorshipMedia,
  getTestimonialsMedia,
} = require('./youtubeService');

const PORT = Number(process.env.MEDIA_API_PORT || 3851);
const app = express();

const ALLOWED_ORIGINS = new Set([
  'https://obradeadulam.org',
  'https://www.obradeadulam.org',
  'http://127.0.0.1:3847',
  'http://localhost:3847',
  'http://127.0.0.1:3000',
  'http://localhost:3000',
]);

app.use((req, res, next) => {
  const origin = req.headers.origin || '';
  if (ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Accept, Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  return next();
});

function getConfig() {
  return {
    ...DEFAULT_CONFIG,
    channelId: process.env.YOUTUBE_CHANNEL_ID || DEFAULT_CONFIG.channelId,
    servicesPlaylistId:
      process.env.YOUTUBE_SERVICES_PLAYLIST_ID || DEFAULT_CONFIG.servicesPlaylistId,
    worshipPlaylistId:
      process.env.YOUTUBE_WORSHIP_PLAYLIST_ID || DEFAULT_CONFIG.worshipPlaylistId,
    testimonialsPlaylistId: process.env.YOUTUBE_TESTIMONIALS_PLAYLIST_ID || '',
  };
}

app.use(express.json({ limit: '32kb' }));

app.post('/api/shopify', async (req, res) => {
  const forwarded = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '')
    .split(',')[0]
    .trim()
    .slice(0, 64);
  try {
    const result = await handleAction(req.body || {}, forwarded);
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  } catch {
    res.status(502).json({ configured: true, available: false, reason: 'unavailable' });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    youtubeConfigured: Boolean(process.env.YOUTUBE_API_KEY),
  });
});

app.get('/api/media/services', async (_req, res) => {
  try {
    const data = await getServicesMedia(getConfig());
    res.setHeader('Cache-Control', data?.live ? 'public, max-age=30' : 'public, max-age=60');
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load services media' });
  }
});

app.get('/api/media/testimonials', async (_req, res) => {
  try {
    const data = await getTestimonialsMedia(getConfig());
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load testimonial media', configured: false, videos: [] });
  }
});

app.get('/api/media/worship', async (_req, res) => {
  try {
    const data = await getWorshipMedia(getConfig());
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load worship media' });
  }
});

const buildDir = path.join(__dirname, '..', 'build');
if (require('fs').existsSync(buildDir)) {
  app.use(express.static(buildDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(buildDir, 'index.html'));
  });
}

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Media API listening on http://127.0.0.1:${PORT}`);
});
