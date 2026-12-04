import { useEffect, useState } from 'react';

const storageKey = (endpoint) => `obra-media-last-good:${endpoint}`;

const looksLikeRealFeed = (json) => {
  if (!json || typeof json !== 'object') return false;
  if (json.source === 'fallback' || json.source === 'empty') return false;
  const videos = Array.isArray(json.videos) ? json.videos : [];
  if (!videos.length) return false;
  return videos.every(
    (video) =>
      video?.id &&
      !String(video.id).startsWith('sample') &&
      !video.isSample &&
      typeof video.thumbnail === 'string' &&
      /^https:\/\//i.test(video.thumbnail)
  );
};

const readLastGood = (endpoint) => {
  try {
    const raw = window.localStorage.getItem(storageKey(endpoint));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return looksLikeRealFeed(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const writeLastGood = (endpoint, json) => {
  try {
    if (looksLikeRealFeed(json)) {
      window.localStorage.setItem(storageKey(endpoint), JSON.stringify(json));
    }
  } catch {
    // Ignore quota / private mode failures.
  }
};

const useMediaFeed = (endpoint) => {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch(endpoint, {
          headers: { Accept: 'application/json' },
          cache: 'no-cache',
        });
        const contentType = response.headers.get('content-type') || '';
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        // SPA hosts sometimes return index.html for unknown API routes.
        if (!contentType.includes('application/json')) {
          throw new Error('non_json_response');
        }
        const json = await response.json();
        if (cancelled) return;

        if (looksLikeRealFeed(json)) {
          writeLastGood(endpoint, json);
          setData(json);
          setStatus('ready');
          return;
        }

        const lastGood = readLastGood(endpoint);
        if (lastGood) {
          setData({ ...lastGood, source: 'cache-stale', reason: json?.reason || 'stale_client' });
          setStatus('ready');
          return;
        }

        setData({
          source: 'empty',
          live: null,
          videos: [],
          reason: json?.reason || 'unavailable',
        });
        setStatus(json?.source === 'empty' ? 'empty' : 'fallback');
      } catch {
        if (cancelled) return;
        const lastGood = readLastGood(endpoint);
        if (lastGood) {
          setData({ ...lastGood, source: 'cache-stale', reason: 'fetch_error' });
          setStatus('ready');
          return;
        }
        setData({ source: 'empty', live: null, videos: [], reason: 'fetch_error' });
        setStatus('error');
      }
    };

    // Hydrate from last good immediately to avoid stock/empty flash.
    const cached = readLastGood(endpoint);
    if (cached) {
      setData({ ...cached, source: 'cache-stale' });
      setStatus('ready');
    }

    load();
    const interval = setInterval(load, 5 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [endpoint]);

  return { data, status };
};

export default useMediaFeed;
