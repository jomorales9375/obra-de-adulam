import { useEffect, useState } from 'react';

const useMediaFeed = (endpoint) => {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch(endpoint, { headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const json = await response.json();
        if (!cancelled) {
          setData(json);
          setStatus(json?.source === 'fallback' ? 'fallback' : 'ready');
        }
      } catch {
        if (!cancelled) {
          setData(null);
          setStatus('error');
        }
      }
    };

    load();
    // Refresh periodically so new livestreams / live status appear without redeploying.
    const interval = setInterval(load, 5 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [endpoint]);

  return { data, status };
};

export default useMediaFeed;
