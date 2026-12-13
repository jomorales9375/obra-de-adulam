const {
  DEFAULT_CONFIG,
  getServicesMedia,
  getWorshipMedia,
  getTestimonialsMedia,
} = require('../../server/youtubeService');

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

function isAllowedOrigin(origin) {
  if (!origin) return false;
  try {
    const url = new URL(origin);
    if (url.hostname === 'obradeadulam.org' || url.hostname === 'www.obradeadulam.org') {
      return true;
    }
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
      return true;
    }
    // Netlify Deploy Previews / branch deploys / primary site subdomain
    if (url.hostname.endsWith('.netlify.app')) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function corsHeaders(event) {
  const origin = event.headers?.origin || event.headers?.Origin || '';
  const headers = {
    'Access-Control-Allow-Methods': 'GET,OPTIONS',
    'Access-Control-Allow-Headers': 'Accept, Content-Type',
    'Content-Type': 'application/json',
    'Cache-Control': 'public, max-age=60, s-maxage=120',
    Vary: 'Origin',
  };
  if (isAllowedOrigin(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

exports.handler = async (event) => {
  const headers = corsHeaders(event);

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod && event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const path = event.path || '';
    const config = getConfig();
    const qs = event.queryStringParameters || {};

    if (qs.health === '1') {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          ok: true,
          youtubeConfigured: Boolean(process.env.YOUTUBE_API_KEY),
          channelConfigured: Boolean(config.channelId),
          worshipPlaylistConfigured: Boolean(config.worshipPlaylistId),
        }),
      };
    }

    if (path.endsWith('/worship') || qs.type === 'worship') {
      const data = await getWorshipMedia(config);
      return { statusCode: 200, headers, body: JSON.stringify(data) };
    }

    if (path.endsWith('/testimonials') || qs.type === 'testimonials') {
      const data = await getTestimonialsMedia(config);
      return { statusCode: 200, headers, body: JSON.stringify(data) };
    }

    const data = await getServicesMedia(config);
    if (data?.live) {
      headers['Cache-Control'] = 'public, max-age=30, s-maxage=45';
    }
    return { statusCode: 200, headers, body: JSON.stringify(data) };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Failed to load media' }),
    };
  }
};
