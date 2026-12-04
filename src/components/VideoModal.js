import React, { useEffect, useRef } from 'react';

const VideoModal = ({ video, onClose }) => {
  const closeRef = useRef(null);
  const previouslyFocused = useRef(null);

  useEffect(() => {
    if (!video) return undefined;

    previouslyFocused.current = document.activeElement;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    // Move focus into the dialog for keyboard / screen-reader users.
    const timer = window.setTimeout(() => {
      closeRef.current?.focus();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      if (previouslyFocused.current && typeof previouslyFocused.current.focus === 'function') {
        previouslyFocused.current.focus();
      }
    };
  }, [video, onClose]);

  if (!video) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl overflow-hidden border border-white/10 bg-ink shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div>
            <p className="font-display text-xl text-white md:text-2xl" id="video-modal-title">
              {video.title}
            </p>
            {video.publishedAt && (
              <p className="mt-1 text-sm text-white/55">
                {new Date(video.publishedAt).toLocaleDateString('es-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            )}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="text-white/70 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="Cerrar video"
          >
            ✕
          </button>
        </div>

        <div className="aspect-video w-full bg-black">
          {video.embedUrl ? (
            <iframe
              title={video.title}
              src={`${video.embedUrl}?autoplay=1&rel=0`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
              <p className="text-white/70">
                Este es contenido de respaldo. Abre YouTube para ver el video completo.
              </p>
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-light uppercase tracking-[0.14em]"
              >
                Abrir en YouTube
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoModal;
