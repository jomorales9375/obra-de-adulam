const fs = require('fs');
const path = require('path');

const CACHE_DIR = path.join(__dirname, '.cache');
const SERVICES_TTL_MS = 45 * 60 * 1000; // completed livestreams
const WORSHIP_TTL_MS = 45 * 60 * 1000;
const LIVE_TTL_MS = 3 * 60 * 1000; // live status checked more often
const YT_API = 'https://www.googleapis.com/youtube/v3';

const DEFAULT_CONFIG = {
  channelId: 'UCsSFBZIYnIClYMP0ENOb4Ug',
  channelHandle: '@obradeadulam9857',
  channelUrl: 'https://www.youtube.com/@obradeadulam9857',
  servicesPlaylistId: '',
  worshipPlaylistId: 'PLWzEcuXCu5EMsMWqdiEUKjD66cBn4zJmJ',
};

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function cachePath(key) {
  return path.join(CACHE_DIR, `${key}.json`);
}

function readCache(key, ttlMs) {
  try {
    ensureCacheDir();
    const file = cachePath(key);
    if (!fs.existsSync(file)) return null;
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (Date.now() - parsed.cachedAt > ttlMs) return null;
    return { data: parsed.data, cachedAt: parsed.cachedAt, fresh: true };
  } catch {
    return null;
  }
}

function readStaleCache(key) {
  try {
    ensureCacheDir();
    const file = cachePath(key);
    if (!fs.existsSync(file)) return null;
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    return { data: parsed.data, cachedAt: parsed.cachedAt, fresh: false };
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  try {
    ensureCacheDir();
    fs.writeFileSync(
      cachePath(key),
      JSON.stringify({ cachedAt: Date.now(), data }, null, 2),
      'utf8'
    );
  } catch {
    // Ignore cache write failures.
  }
}

function uploadsPlaylistId(channelId) {
  if (!channelId || !channelId.startsWith('UC')) return '';
  return `UU${channelId.slice(2)}`;
}

function parseDurationSeconds(isoDuration) {
  if (!isoDuration || typeof isoDuration !== 'string') return null;
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return null;
  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  return hours * 3600 + minutes * 60 + seconds;
}

function mapVideo(item) {
  const snippet = item.snippet || {};
  const thumbs = snippet.thumbnails || {};
  const videoId =
    item.id?.videoId ||
    (typeof item.id === 'string' ? item.id : '') ||
    snippet.resourceId?.videoId ||
    item.contentDetails?.videoId ||
    '';

  return {
    id: videoId,
    title: snippet.title || 'Sin título',
    description: snippet.description || '',
    publishedAt: snippet.publishedAt || snippet.publishTime || null,
    thumbnail:
      thumbs.maxres?.url ||
      thumbs.standard?.url ||
      thumbs.high?.url ||
      thumbs.medium?.url ||
      thumbs.default?.url ||
      '',
    url: videoId ? `https://www.youtube.com/watch?v=${videoId}` : '',
    embedUrl: videoId ? `https://www.youtube.com/embed/${videoId}` : '',
    durationSeconds: parseDurationSeconds(item.contentDetails?.duration),
    liveBroadcastContent: snippet.liveBroadcastContent || 'none',
    actualStartTime: item.liveStreamingDetails?.actualStartTime || null,
    actualEndTime: item.liveStreamingDetails?.actualEndTime || null,
  };
}

function isShort(video) {
  if (video.durationSeconds != null && video.durationSeconds > 0 && video.durationSeconds < 90) {
    return true;
  }
  const title = (video.title || '').toLowerCase();
  return title.includes('#shorts') || title.includes('#short');
}

function isCompletedLivestream(video) {
  if (!video?.id) return false;
  if (isShort(video)) return false;
  // Completed broadcasts expose an end time in liveStreamingDetails.
  if (video.actualEndTime) return true;
  return false;
}

function fallbackServices() {
  return {
    source: 'fallback',
    live: null,
    videos: [
      {
        id: 'sample-service-1',
        title: 'Servicio Dominical — Muestra',
        description:
          'Conecta tu canal de YouTube para mostrar automáticamente los livestreams más recientes.',
        publishedAt: new Date().toISOString(),
        thumbnail: '/service.jpg',
        url: DEFAULT_CONFIG.channelUrl,
        embedUrl: '',
        isSample: true,
      },
      {
        id: 'sample-service-2',
        title: 'Enseñanza reciente — Muestra',
        description: 'Los servicios en vivo grabados aparecerán aquí una vez configurada la API.',
        publishedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
        thumbnail: '/teaching.jpg',
        url: DEFAULT_CONFIG.channelUrl,
        embedUrl: '',
        isSample: true,
      },
      {
        id: 'sample-service-3',
        title: 'Comunión en vivo — Muestra',
        description: 'Mientras tanto, puedes visitar nuestro canal de YouTube.',
        publishedAt: new Date(Date.now() - 86400000 * 14).toISOString(),
        thumbnail: '/community.jpg',
        url: DEFAULT_CONFIG.channelUrl,
        embedUrl: '',
        isSample: true,
      },
    ],
  };
}

function fallbackWorship() {
  return {
    source: 'fallback',
    videos: [
      {
        id: 'sample-worship-1',
        title: 'Adoración — Muestra 1',
        description: 'La playlist de adoración se sincronizará automáticamente.',
        publishedAt: new Date().toISOString(),
        thumbnail: '/Servicio.jpg',
        url: DEFAULT_CONFIG.channelUrl,
        embedUrl: '',
        isSample: true,
      },
      {
        id: 'sample-worship-2',
        title: 'Adoración — Muestra 2',
        description: 'Covers y música original aparecerán en este carrusel.',
        publishedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        thumbnail: '/Comunidad.jpg',
        url: DEFAULT_CONFIG.channelUrl,
        embedUrl: '',
        isSample: true,
      },
      {
        id: 'sample-worship-3',
        title: 'Adoración — Muestra 3',
        description: 'Reproduce sin salir del sitio cuando la API esté activa.',
        publishedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
        thumbnail: '/Enseñanza.jpg',
        url: DEFAULT_CONFIG.channelUrl,
        embedUrl: '',
        isSample: true,
      },
    ],
  };
}

async function ytFetch(pathname, params, apiKey) {
  const url = new URL(`${YT_API}/${pathname}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });
  url.searchParams.set('key', apiKey);

  const response = await fetch(url);
  if (!response.ok) {
    const text = await response.text();
    const error = new Error(`YouTube API ${response.status}: ${text.slice(0, 200)}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

async function getLiveBroadcast(apiKey, channelId) {
  const data = await ytFetch(
    'search',
    {
      part: 'snippet',
      channelId,
      eventType: 'live',
      type: 'video',
      maxResults: 1,
    },
    apiKey
  );
  const item = data.items?.[0];
  if (!item) return null;
  const video = mapVideo(item);
  return {
    ...video,
    isLive: true,
  };
}

async function getPlaylistVideoIds(apiKey, playlistId, maxResults = 25) {
  const data = await ytFetch(
    'playlistItems',
    {
      part: 'contentDetails,snippet',
      playlistId,
      maxResults: String(maxResults),
    },
    apiKey
  );

  return (data.items || [])
    .map((item) => item.contentDetails?.videoId || item.snippet?.resourceId?.videoId)
    .filter(Boolean);
}

async function getVideosByIds(apiKey, ids) {
  if (!ids.length) return [];
  const data = await ytFetch(
    'videos',
    {
      part: 'snippet,contentDetails,liveStreamingDetails',
      id: ids.join(','),
      maxResults: String(Math.min(ids.length, 50)),
    },
    apiKey
  );
  return (data.items || []).map(mapVideo);
}

async function getCompletedLivestreams(apiKey, config, limit = 3) {
  const playlistId = config.servicesPlaylistId || uploadsPlaylistId(config.channelId);
  // Pull a wider window of recent uploads, then keep only completed livestreams.
  const ids = await getPlaylistVideoIds(apiKey, playlistId, 30);
  const details = await getVideosByIds(apiKey, ids);

  return details
    .filter(isCompletedLivestream)
    .sort((a, b) => {
      const aTime = new Date(a.actualEndTime || a.publishedAt || 0).getTime();
      const bTime = new Date(b.actualEndTime || b.publishedAt || 0).getTime();
      return bTime - aTime;
    })
    .slice(0, limit)
    .map(({ durationSeconds, liveBroadcastContent, actualStartTime, actualEndTime, ...publicVideo }) => publicVideo);
}

async function getPlaylistVideos(apiKey, playlistId, maxResults = 8) {
  const ids = await getPlaylistVideoIds(apiKey, playlistId, maxResults);
  const details = await getVideosByIds(apiKey, ids);
  return details
    .filter((video) => video.id && video.title !== 'Private video' && video.title !== 'Deleted video')
    .map(({ durationSeconds, liveBroadcastContent, actualStartTime, actualEndTime, ...publicVideo }) => publicVideo);
}

async function resolveLive(apiKey, channelId) {
  const cached = readCache('live', LIVE_TTL_MS);
  if (cached) {
    return { live: cached.data, cache: 'hit' };
  }

  try {
    const live = await getLiveBroadcast(apiKey, channelId);
    writeCache('live', live);
    return { live, cache: 'miss' };
  } catch (error) {
    const stale = readStaleCache('live');
    if (stale) {
      return { live: stale.data, cache: 'stale', error: error.message };
    }
    return { live: null, cache: 'miss', error: error.message };
  }
}

async function getServicesMedia(config = DEFAULT_CONFIG) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  const videosCached = readCache('services-videos', SERVICES_TTL_MS);

  if (!apiKey) {
    const stale = readStaleCache('services-videos');
    if (stale?.data?.videos?.length) {
      return {
        source: 'cache-stale',
        live: null,
        videos: stale.data.videos,
        cache: 'stale',
        reason: 'missing_api_key',
      };
    }
    return { ...fallbackServices(), cache: 'miss', reason: 'missing_api_key' };
  }

  let videosPayload = videosCached?.data || null;
  let videosCacheState = videosCached ? 'hit' : 'miss';

  if (!videosPayload) {
    try {
      const videos = await getCompletedLivestreams(apiKey, config, 3);
      videosPayload = { videos };
      writeCache('services-videos', videosPayload);
      videosCacheState = 'miss';
    } catch (error) {
      const stale = readStaleCache('services-videos');
      if (stale?.data?.videos?.length) {
        videosPayload = stale.data;
        videosCacheState = 'stale';
      } else {
        return { ...fallbackServices(), reason: error.message };
      }
    }
  }

  const liveResult = await resolveLive(apiKey, config.channelId);

  return {
    source: videosCacheState === 'stale' ? 'cache-stale' : 'youtube',
    live: liveResult.live,
    videos: videosPayload.videos || [],
    cache: {
      videos: videosCacheState,
      live: liveResult.cache,
    },
  };
}

async function getWorshipMedia(config = DEFAULT_CONFIG) {
  const cached = readCache('worship', WORSHIP_TTL_MS);
  if (cached) {
    return { ...cached.data, source: 'youtube', cache: 'hit' };
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey || !config.worshipPlaylistId) {
    const stale = readStaleCache('worship');
    if (stale?.data?.videos?.length) {
      return {
        ...stale.data,
        source: 'cache-stale',
        cache: 'stale',
        reason: !apiKey ? 'missing_api_key' : 'missing_worship_playlist',
      };
    }
    return {
      ...fallbackWorship(),
      cache: 'miss',
      reason: !apiKey ? 'missing_api_key' : 'missing_worship_playlist',
    };
  }

  try {
    const videos = await getPlaylistVideos(apiKey, config.worshipPlaylistId, 8);
    const payload = { videos };
    writeCache('worship', payload);
    return { ...payload, source: 'youtube', cache: 'miss' };
  } catch (error) {
    const stale = readStaleCache('worship');
    if (stale?.data?.videos?.length) {
      return {
        ...stale.data,
        source: 'cache-stale',
        cache: 'stale',
        error: error.message,
      };
    }
    return { ...fallbackWorship(), reason: error.message };
  }
}

module.exports = {
  DEFAULT_CONFIG,
  getServicesMedia,
  getWorshipMedia,
  fallbackServices,
  fallbackWorship,
};
