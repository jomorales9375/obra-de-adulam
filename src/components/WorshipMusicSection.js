import React, { useMemo, useRef, useState } from 'react';
import Reveal from './Reveal';
import VideoModal from './VideoModal';
import YouTubeThumbnail from './YouTubeThumbnail';
import useMediaFeed from '../hooks/useMediaFeed';
import MEDIA_CONFIG from '../config/media';

const PlayGlyph = () => (
  <span className="video-card-play">
    <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-current" aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  </span>
);

const WorshipMusicSection = () => {
  const { data, status } = useMediaFeed('/api/media/worship');
  const [activeVideo, setActiveVideo] = useState(null);
  const scrollerRef = useRef(null);
  const feed = data;
  const videos = useMemo(
    () =>
      (feed?.videos || []).filter(
        (video) => video?.id && !String(video.id).startsWith('sample') && !video.isSample
      ),
    [feed]
  );
  const isLoading = status === 'loading' && !feed;
  const showingStale = feed?.source === 'cache-stale';

  const scrollBy = (direction) => {
    const node = scrollerRef.current;
    if (!node) return;
    const card = node.querySelector('.video-carousel-item');
    const amount = card ? card.getBoundingClientRect().width + 16 : node.clientWidth * 0.8;
    node.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  const musicLinks = [
    { label: 'Spotify', href: MEDIA_CONFIG.music.spotifyUrl },
    { label: 'Apple Music', href: MEDIA_CONFIG.music.appleMusicUrl },
  ].filter((link) => Boolean(link.href && String(link.href).trim()));

  return (
    <section className="relative overflow-hidden bg-sand-soft">
      <div className="container-site py-16 md:py-24">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-8">
            <p className="eyebrow">Adoración y música</p>
            <h2 className="display mt-4 text-display-md">Adoración más allá del domingo.</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/70">
              Nuestro corazón es crear música que lleve a las personas a la presencia de Dios.
              Experimenta nuestra adoración dondequiera que estés.
            </p>
          </Reveal>

          {musicLinks.length > 0 && (
            <Reveal delay={2} className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              {musicLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost !px-5 !py-3 uppercase tracking-[0.14em]"
                >
                  {link.label}
                </a>
              ))}
            </Reveal>
          )}
        </div>

        <Reveal className="mx-auto mt-10 max-w-5xl overflow-hidden bg-ink text-white" delay={1}>
          <div className="grid md:grid-cols-2">
            <div className="relative aspect-[16/11] md:aspect-auto md:min-h-[16rem]">
              <img
                src="/Servicio.jpg"
                alt="Ministerio de adoración"
                className="absolute inset-0 h-full w-full object-cover opacity-70"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/40 to-transparent" />
            </div>
            <div className="flex flex-col justify-center p-7 md:p-10">
              <p className="text-xs uppercase tracking-[0.22em] text-brass-soft">
                Lanzamientos originales
              </p>
              <h3 className="mt-3 font-display text-2xl md:text-3xl">
                Música que abre espacio para Su presencia
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-white/70 md:text-base">
                Escucha nuestros covers y lanzamientos originales, o mira las sesiones de
                adoración aquí mismo sin salir del sitio.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mx-auto mt-10 flex w-full max-w-5xl items-center justify-between gap-4">
          <p className="text-sm uppercase tracking-[0.2em] text-ink/45">Videos de adoración</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              className="h-9 w-9 border border-ink/15 text-ink transition hover:bg-white"
              aria-label="Ver videos anteriores"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              className="h-9 w-9 border border-ink/15 text-ink transition hover:bg-white"
              aria-label="Ver más videos"
            >
              →
            </button>
          </div>
        </div>

        <div className="video-carousel-shell">
          <div ref={scrollerRef} className="video-carousel">
            {isLoading &&
              Array.from({ length: 3 }).map((_, index) => (
                <div key={`skeleton-${index}`} className="video-carousel-item animate-pulse">
                  <div className="aspect-video bg-ink/10" />
                  <div className="mt-4 h-3 w-24 bg-ink/10" />
                  <div className="mt-3 h-5 w-4/5 bg-ink/10" />
                </div>
              ))}

            {!isLoading && videos.length === 0 && (
              <div className="w-full max-w-xl border border-ink/10 bg-white/70 p-6">
                <p className="font-display text-2xl text-ink">Videos de adoración próximamente</p>
                <p className="mt-2 text-ink/60">
                  La playlist se sincronizará automáticamente cuando YouTube esté disponible.
                </p>
                <a
                  href={MEDIA_CONFIG.youtube.channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline mt-4 inline-flex text-ocean"
                >
                  Ver canal de YouTube
                </a>
              </div>
            )}

            {!isLoading &&
              videos.map((video) => (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => setActiveVideo(video)}
                  className="group video-carousel-item video-card bg-transparent"
                  aria-label={`Reproducir: ${video.title}`}
                >
                  <div className="video-card-thumb bg-white shadow-[0_12px_30px_rgba(2,21,38,0.06)]">
                    <YouTubeThumbnail videoId={video.id} src={video.thumbnail} />
                    <div className="absolute inset-0 flex items-center justify-center bg-ink/20 transition group-hover:bg-ink/30">
                      <PlayGlyph />
                    </div>
                  </div>
                  <div className="video-card-meta text-ink">
                    <p className="text-[0.7rem] uppercase tracking-[0.18em] text-ocean">
                      {video.publishedAt
                        ? new Date(video.publishedAt).toLocaleDateString('es-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'Adoración'}
                    </p>
                    <h3 className="video-card-title line-clamp-2 text-ink">{video.title}</h3>
                  </div>
                </button>
              ))}
          </div>
        </div>

        {showingStale && videos.length > 0 && (
          <p className="mt-6 text-sm text-ink/45">
            Mostrando los últimos videos recuperados. Se actualizarán automáticamente cuando
            YouTube esté disponible.
          </p>
        )}
      </div>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </section>
  );
};

export default WorshipMusicSection;
