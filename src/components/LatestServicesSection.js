import React, { useMemo, useState } from 'react';
import Reveal from './Reveal';
import VideoModal from './VideoModal';
import useMediaFeed from '../hooks/useMediaFeed';
import MEDIA_CONFIG from '../config/media';

const formatDate = (value) => {
  if (!value) return '';
  return new Date(value).toLocaleDateString('es-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const PlayGlyph = () => (
  <span className="video-card-play">
    <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-current" aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  </span>
);

const CLIENT_FALLBACK = {
  source: 'fallback',
  live: null,
  videos: [
    {
      id: 'sample-service-1',
      title: 'Servicio Dominical — Muestra',
      publishedAt: new Date().toISOString(),
      thumbnail: '/service.jpg',
      url: MEDIA_CONFIG.youtube.channelUrl,
      embedUrl: '',
    },
    {
      id: 'sample-service-2',
      title: 'Enseñanza reciente — Muestra',
      publishedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
      thumbnail: '/teaching.jpg',
      url: MEDIA_CONFIG.youtube.channelUrl,
      embedUrl: '',
    },
    {
      id: 'sample-service-3',
      title: 'Comunión en vivo — Muestra',
      publishedAt: new Date(Date.now() - 86400000 * 14).toISOString(),
      thumbnail: '/community.jpg',
      url: MEDIA_CONFIG.youtube.channelUrl,
      embedUrl: '',
    },
  ],
};

const ServiceCard = ({ video, featured = false, onPlay }) => (
  <button
    type="button"
    onClick={() => onPlay(video)}
    className="group video-card mx-auto w-full"
    aria-label={`Reproducir: ${video.title}`}
  >
    <div className="video-card-thumb">
      <img src={video.thumbnail} alt="" loading="lazy" decoding="async" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/15 to-transparent" />
      <div className="absolute inset-0 flex items-center justify-center">
        <PlayGlyph />
      </div>
      {featured && (
        <span className="absolute left-3 top-3 bg-white/95 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ink">
          Más reciente
        </span>
      )}
    </div>
    <div className="video-card-meta text-white">
      <p className="text-[0.7rem] uppercase tracking-[0.18em] text-brass-soft">
        Livestream · {formatDate(video.publishedAt)}
      </p>
      <h3 className="video-card-title line-clamp-2 text-white">{video.title}</h3>
    </div>
  </button>
);

const LatestServicesSection = () => {
  const { data, status } = useMediaFeed('/api/media/services');
  const [activeVideo, setActiveVideo] = useState(null);

  const feed = data || (status === 'error' ? CLIENT_FALLBACK : null);
  const live = feed?.live || null;
  const videos = useMemo(() => (feed?.videos || []).slice(0, 3), [feed]);
  const isLoading = status === 'loading' && !feed;
  const showingFallback =
    status === 'fallback' || status === 'error' || feed?.source === 'fallback';

  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(11,79,156,0.35),transparent_50%)]" />
      <div className="container-site relative z-10 py-16 md:py-24">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-3xl">
            <p className="eyebrow text-brass-soft">Últimos servicios</p>
            <h2 className="display mt-4 text-display-md text-white">
              Encuentra a Dios dondequiera que estés.
            </h2>
            <p className="mt-5 max-w-2xl text-lg text-white/70">
              Mira nuestros livestreams más recientes. La presencia de Dios no está limitada
              a un edificio.
            </p>
          </Reveal>

          <Reveal delay={2} className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            {live && (
              <button
                type="button"
                onClick={() => setActiveVideo(live)}
                className="inline-flex items-center gap-3 border border-red-400/40 bg-red-500/15 px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-red-500/25"
                aria-live="polite"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inset-0 animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative h-2.5 w-2.5 rounded-full bg-red-500" />
                </span>
                En vivo ahora · Ver transmisión
              </button>
            )}
            <a
              href={MEDIA_CONFIG.youtube.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-white uppercase tracking-[0.14em]"
            >
              Ver todos los servicios
            </a>
          </Reveal>
        </div>

        {isLoading ? (
          <div className="video-grid">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={`skeleton-${index}`} className="mx-auto w-full max-w-md animate-pulse">
                <div className="aspect-video bg-white/5" />
                <div className="mt-4 h-3 w-28 bg-white/10" />
                <div className="mt-3 h-5 w-4/5 bg-white/10" />
              </div>
            ))}
          </div>
        ) : videos.length === 0 ? (
          <Reveal className="mt-10 max-w-3xl border border-white/10 bg-white/5 p-8">
            <p className="font-display text-2xl text-white">Aún no hay livestreams recientes</p>
            <p className="mt-3 max-w-2xl text-white/65">
              Cuando publiquemos un servicio en vivo, aparecerá aquí automáticamente.
            </p>
          </Reveal>
        ) : (
          <div className="video-grid">
            {videos.map((video, index) => (
              <Reveal key={video.id} delay={Math.min(index + 1, 3)}>
                <ServiceCard
                  video={video}
                  featured={index === 0}
                  onPlay={setActiveVideo}
                />
              </Reveal>
            ))}
          </div>
        )}

        {showingFallback && (
          <p className="mt-8 text-sm text-white/45">
            Mostrando contenido de respaldo. Los livestreams se actualizarán automáticamente
            cuando YouTube esté disponible.
          </p>
        )}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-paper" />
      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </section>
  );
};

export default LatestServicesSection;
