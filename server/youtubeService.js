const fs = require('fs');
const path = require('path');

// Netlify Functions / Lambda only allow durable writes under /tmp.
const IS_SERVERLESS = Boolean(
  process.env.NETLIFY ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.LAMBDA_TASK_ROOT
);
const CACHE_DIR = IS_SERVERLESS
  ? path.join('/tmp', 'obra-de-adulam-youtube-cache')
  : path.join(__dirname, '.cache');

const SERVICES_TTL_MS = 45 * 60 * 1000;
const WORSHIP_TTL_MS = 45 * 60 * 1000;
const TESTIMONIALS_TTL_MS = 45 * 60 * 1000;
const LIVE_TTL_MS = 3 * 60 * 1000;
const YT_API = 'https://www.googleapis.com/youtube/v3';

// In-memory layer survives warm Netlify invocations even if disk is flaky.
const memoryCache = new Map();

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
  const mem = memoryCache.get(key);
  if (mem && Date.now() - mem.cachedAt <= ttlMs) {
    return { data: mem.data, cachedAt: mem.cachedAt, fresh: true };
  }

  try {
    ensureCacheDir();
    const file = cachePath(key);
    if (!fs.existsSync(file)) return null;
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    memoryCache.set(key, parsed);
    if (Date.now() - parsed.cachedAt > ttlMs) return null;
    return { data: parsed.data, cachedAt: parsed.cachedAt, fresh: true };
  } catch {
    return null;
  }
}

function readStaleCache(key) {
  const mem = memoryCache.get(key);
  if (mem?.data) {
    return { data: mem.data, cachedAt: mem.cachedAt, fresh: false };
  }

  try {
    ensureCacheDir();
    const file = cachePath(key);
    if (!fs.existsSync(file)) return null;
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    memoryCache.set(key, parsed);
    return { data: parsed.data, cachedAt: parsed.cachedAt, fresh: false };
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  const payload = { cachedAt: Date.now(), data };
  memoryCache.set(key, payload);
  try {
    ensureCacheDir();
    fs.writeFileSync(cachePath(key), JSON.stringify(payload), 'utf8');
  } catch {
    // Disk may be unavailable; memory cache still helps warm invokes.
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

/** Highest-quality YouTube thumbnail URL for a video id. */
function youtubeThumbnailUrl(videoId, thumbs = {}) {
  if (thumbs.maxres?.url) return thumbs.maxres.url;
  if (thumbs.standard?.url) return thumbs.standard.url;
  if (thumbs.high?.url) return thumbs.high.url;
  if (thumbs.medium?.url) return thumbs.medium.url;
  if (thumbs.default?.url) return thumbs.default.url;
  if (!videoId) return '';
  // Prefer hqdefault when the API omitted sizes — maxresdefault often 404s/placeholder.
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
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
    thumbnail: youtubeThumbnailUrl(videoId, thumbs),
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
  if (video.actualEndTime) return true;
  return false;
}

function emptyServices(reason) {
  return {
    source: 'empty',
    live: null,
    videos: [],
    cache: 'miss',
    reason: reason || 'unavailable',
  };
}

function emptyWorship(reason) {
  return {
    source: 'empty',
    videos: [],
    cache: 'miss',
    reason: reason || 'unavailable',
  };
}

function emptyTestimonials(reason, configured = false) {
  return {
    source: 'empty',
    configured,
    videos: [],
    cache: 'miss',
    reason: reason || 'unavailable',
  };
}

function normalizePlaylistId(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  try {
    const url = new URL(raw);
    const fromQuery = url.searchParams.get('list');
    if (fromQuery) return fromQuery.trim();
  } catch {
    // A raw playlist id is expected.
  }
  const match = raw.match(/[?&]list=([A-Za-z0-9_-]+)/);
  if (match) return match[1];
  return raw;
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

async function getAllPlaylistVideoIds(apiKey, playlistId, limit = 40) {
  const ids = [];
  let pageToken = '';
  while (ids.length < limit) {
    const data = await ytFetch(
      'playlistItems',
      {
        part: 'contentDetails,snippet',
        playlistId,
        maxResults: String(Math.min(50, limit - ids.length)),
        pageToken: pageToken || undefined,
      },
      apiKey
    );
    (data.items || []).forEach((item) => {
      const id = item.contentDetails?.videoId || item.snippet?.resourceId?.videoId;
      if (id) ids.push(id);
    });
    pageToken = data.nextPageToken || '';
    if (!pageToken) break;
  }
  return ids.slice(0, limit);
}

async function detectOrientation(videoId) {
  try {
    const url = new URL('https://www.youtube.com/oembed');
    url.searchParams.set('url', `https://www.youtube.com/watch?v=${videoId}`);
    url.searchParams.set('format', 'json');
    url.searchParams.set('maxwidth', '480');
    url.searchParams.set('maxheight', '480');
    const response = await fetch(url);
    if (!response.ok) return 'landscape';
    const data = await response.json();
    if (Number(data.height) > Number(data.width)) return 'portrait';
    return 'landscape';
  } catch {
    return 'landscape';
  }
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

async function getVideosByIdsInOrder(apiKey, ids) {
  if (!ids.length) return [];
  const videos = [];
  for (let index = 0; index < ids.length; index += 50) {
    const chunk = ids.slice(index, index + 50);
    const data = await ytFetch(
      'videos',
      {
        part: 'snippet,contentDetails,liveStreamingDetails,status',
        id: chunk.join(','),
        maxResults: String(chunk.length),
      },
      apiKey
    );
    (data.items || []).forEach((item) => {
      const privacy = item.status?.privacyStatus || 'public';
      // Unlisted playlist videos are valid testimonials. Private videos are not.
      if (privacy === 'private') return;
      videos.push({
        ...mapVideo(item),
        privacyStatus: privacy,
        embeddable: item.status?.embeddable !== false,
      });
    });
  }
  const order = new Map(ids.map((id, index) => [id, index]));
  videos.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  return videos;
}

async function getCompletedLivestreams(apiKey, config, limit = 3) {
  const playlistId = config.servicesPlaylistId || uploadsPlaylistId(config.channelId);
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
    .map(
      ({ durationSeconds, liveBroadcastContent, actualStartTime, actualEndTime, ...publicVideo }) =>
        publicVideo
    );
}

async function getPlaylistVideos(apiKey, playlistId, maxResults = 8) {
  const ids = await getPlaylistVideoIds(apiKey, playlistId, maxResults);
  const details = await getVideosByIds(apiKey, ids);
  return details
    .filter((video) => video.id && video.title !== 'Private video' && video.title !== 'Deleted video')
    .map(
      ({ durationSeconds, liveBroadcastContent, actualStartTime, actualEndTime, ...publicVideo }) =>
        publicVideo
    );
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

function hasRealVideos(payload) {
  const videos = payload?.videos || [];
  return (
    videos.length > 0 &&
    videos.every(
      (video) =>
        video?.id &&
        !String(video.id).startsWith('sample') &&
        !video.isSample &&
        typeof video.thumbnail === 'string' &&
        /^https:\/\/(i\.ytimg\.com|img\.youtube\.com)\//.test(video.thumbnail)
    )
  );
}

async function getServicesMedia(config = DEFAULT_CONFIG) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  const videosCached = readCache('services-videos', SERVICES_TTL_MS);

  if (!apiKey) {
    const stale = readStaleCache('services-videos');
    if (hasRealVideos(stale?.data)) {
      return {
        source: 'cache-stale',
        live: null,
        videos: stale.data.videos,
        cache: 'stale',
        reason: 'missing_api_key',
      };
    }
    return emptyServices('missing_api_key');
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
      if (hasRealVideos(stale?.data)) {
        videosPayload = stale.data;
        videosCacheState = 'stale';
      } else {
        return emptyServices(error.message);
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

async function getTestimonialsMedia(config = DEFAULT_CONFIG) {
  const playlistId = normalizePlaylistId(
    config.testimonialsPlaylistId ||
      process.env.YOUTUBE_TESTIMONIALS_PLAYLIST_ID ||
      'PLPL5QAeKKkJQ'
  );
  if (!playlistId) {
    return emptyTestimonials('missing_testimonials_playlist', false);
  }

  const cacheKey = `testimonials-${playlistId}`;
  const cached = readCache(cacheKey, TESTIMONIALS_TTL_MS);
  if (cached && Array.isArray(cached.data?.videos)) {
    return { ...cached.data, source: 'youtube', cache: 'hit', configured: true };
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    const stale = readStaleCache(cacheKey);
    if (stale?.data?.videos) {
      return {
        ...stale.data,
        source: 'cache-stale',
        cache: 'stale',
        configured: true,
        reason: 'missing_api_key',
      };
    }
    return emptyTestimonials('missing_api_key', true);
  }

  try {
    const ids = await getAllPlaylistVideoIds(apiKey, playlistId, 40);
    const details = await getVideosByIdsInOrder(apiKey, ids);
    const usable = details.filter(
      (video) =>
        video.id &&
        video.title !== 'Private video' &&
        video.title !== 'Deleted video' &&
        typeof video.thumbnail === 'string' &&
        /^https:\/\/(i\.ytimg\.com|img\.youtube\.com)\//.test(video.thumbnail)
    );

    const videos = [];
    for (const video of usable) {
      const orientation = await detectOrientation(video.id);
      videos.push({
        id: video.id,
        title: video.title,
        description: video.description,
        publishedAt: video.publishedAt,
        thumbnail: video.thumbnail,
        orientation,
        privacyStatus: video.privacyStatus || 'public',
        embeddable: video.embeddable !== false,
      });
    }

    const payload = { configured: true, videos };
    writeCache(cacheKey, payload);
    return { ...payload, source: 'youtube', cache: 'miss' };
  } catch (error) {
    const stale = readStaleCache(cacheKey);
    if (stale?.data?.videos) {
      return {
        ...stale.data,
        source: 'cache-stale',
        cache: 'stale',
        configured: true,
      };
    }
    return emptyTestimonials('unavailable', true);
  }
}

async function getWorshipMedia(config = DEFAULT_CONFIG) {
  const cached = readCache('worship', WORSHIP_TTL_MS);
  if (cached && hasRealVideos(cached.data)) {
    return { ...cached.data, source: 'youtube', cache: 'hit' };
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey || !config.worshipPlaylistId) {
    const stale = readStaleCache('worship');
    if (hasRealVideos(stale?.data)) {
      return {
        ...stale.data,
        source: 'cache-stale',
        cache: 'stale',
        reason: !apiKey ? 'missing_api_key' : 'missing_worship_playlist',
      };
    }
    return emptyWorship(!apiKey ? 'missing_api_key' : 'missing_worship_playlist');
  }

  try {
    const videos = await getPlaylistVideos(apiKey, config.worshipPlaylistId, 8);
    const payload = { videos };
    writeCache('worship', payload);
    return { ...payload, source: 'youtube', cache: 'miss' };
  } catch (error) {
    const stale = readStaleCache('worship');
    if (hasRealVideos(stale?.data)) {
      return {
        ...stale.data,
        source: 'cache-stale',
        cache: 'stale',
        error: error.message,
      };
    }
    return emptyWorship(error.message);
  }
}

module.exports = {
  DEFAULT_CONFIG,
  getServicesMedia,
  getWorshipMedia,
  getTestimonialsMedia,
  normalizePlaylistId,
  youtubeThumbnailUrl,
  emptyServices,
  emptyWorship,
};
