import React, { useRef, useEffect, useState } from 'react';

const OptimizedVideo = ({
  src,
  fallbackSrc,
  poster,
  className = '',
  onLoad,
  onError,
  startTime = 0,
  ...props
}) => {
  const videoRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
    setIsMobile(mobile);

    if (!mobile) {
      const timer = setTimeout(() => setShouldLoad(true), 100);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (!shouldLoad || !videoRef.current) return undefined;

    const video = videoRef.current;
    let cancelled = false;

    const loadTimeout = setTimeout(() => {
      if (!cancelled && !isLoaded && video.readyState >= 2) {
        setIsLoaded(true);
      }
    }, 3000);

    const handleLoadedData = () => {
      setIsLoaded(true);
      if (onLoad) onLoad(video);
    };

    const handleError = (error) => {
      if (onError) onError(error);
    };

    const handleCanPlay = () => setIsLoaded(true);

    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);

    if (startTime > 0) {
      video.currentTime = startTime;
    }

    video.play().catch(() => {
      // Autoplay can fail silently; poster/image remains visible.
    });

    return () => {
      cancelled = true;
      clearTimeout(loadTimeout);
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
    };
  }, [shouldLoad, startTime, onLoad, onError, src, isLoaded]);

  if (isMobile) return null;

  return (
    <video
      ref={videoRef}
      className={`${className} ${isLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-1000`}
      muted
      loop
      playsInline
      preload="metadata"
      poster={poster}
      aria-hidden="true"
      tabIndex={-1}
      {...props}
    >
      {src && <source src={src} type="video/mp4" />}
      {fallbackSrc && <source src={fallbackSrc} type="video/mp4" />}
    </video>
  );
};

export default OptimizedVideo;
