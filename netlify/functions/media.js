const {
  DEFAULT_CONFIG,
  getServicesMedia,
  getWorshipMedia,
} = require('../../server/youtubeService');

const ALLOWED_ORIGINS = new Set([
  'https://obradeadulam.org',
  'https://www.obradeadulam.org',
  'http://127.0.0.1:3847',
  'http://localhost:3847',
  'http://127.0.0.1:3000',
  'http://localhost:3000',
]);

function getConfig() {
  return {
    ...DEFAULT_CONFIG,
    channelId: process.env.YOUTUBE_CHANNEL_ID || DEFAULT_CONFIG.channelId,
    servicesPlaylistId:
      process.env.YOUTUBE_SERVICES_PLAYLIST_ID || DEFAULT_CONFIG.servicesPlaylistId,
    worshipPlaylistId:
      process.env.YOUTUBE_WORSHIP_PLAYLIST_ID || DEFAULT_CONFIG.worshipPlaylistId,
  };
}

function corsHeaders(event) {
  const origin = event.headers?.origin || event.headers?.Origin || '';
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : 'https://obradeadulam.org';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET,OPTIONS',
    'Access-Control-Allow-Headers': 'Accept, Content-Type',
    'Content-Type': 'application/json',
    'Cache-Control': 'public, max-age=60, s-maxage=120',
    Vary: 'Origin',
  };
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

    if (path.endsWith('/worship') || event.queryStringParameters?.type === 'worship') {
      const data = await getWorshipMedia(config);
      return { statusCode: 200, headers, body: JSON.stringify(data) };
    }

    const data = await getServicesMedia(config);
    // Live status should refresh more often at the CDN edge when a stream is active.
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
