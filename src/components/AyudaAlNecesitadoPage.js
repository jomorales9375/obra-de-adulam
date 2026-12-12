import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from './Seo';
import Reveal from './Reveal';
import YouTubeThumbnail from './YouTubeThumbnail';
import LatinAmericaMap from './LatinAmericaMap';
import { CHURCH } from '../config/church';
import AYUDA from '../config/ayudaAlNecesitado';
import './AyudaAlNecesitado.css';

const youtubeIdFrom = (item) => {
  const raw = item.youtubeId || item.youtubeUrl || '';
  if (!raw) return '';
  if (/^[\w-]{11}$/.test(raw)) return raw;
  try {
    const url = new URL(raw);
    if (url.hostname.includes('youtu.be')) {
      return url.pathname.replace('/', '').slice(0, 11);
    }
    const fromQuery = url.searchParams.get('v');
    if (fromQuery) return fromQuery;
    const parts = url.pathname.split('/').filter(Boolean);
    const embedIndex = parts.findIndex((part) => part === 'embed' || part === 'shorts');
    if (embedIndex >= 0 && parts[embedIndex + 1]) return parts[embedIndex + 1];
  } catch {
    return '';
  }
  return '';
};

const isHttpUrl = (value) => /^https?:\/\//i.test(value || '');

const MinistryPhoto = ({
  src,
  srcSet,
  webpSrcSet,
  alt,
  label,
  className = '',
  priority = false,
  note,
  sizes = '(max-width: 768px) 92vw, 560px',
}) => {
  if (src) {
    return (
      <figure className={`aan-photo ${className}`.trim()}>
        <div className="aan-photo-frame">
          <picture>
            {webpSrcSet ? <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} /> : null}
            <img
              src={src}
              srcSet={srcSet || undefined}
              sizes={srcSet ? sizes : undefined}
              alt={alt || ''}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={priority ? 'high' : 'auto'}
            />
          </picture>
        </div>
        {note ? <figcaption className="aan-photo-note">{note}</figcaption> : null}
      </figure>
    );
  }

  return (
    <figure className={`aan-photo ${className}`.trim()}>
      <div className="aan-photo-frame aan-placeholder" role="img" aria-label={label}>
        <span className="aan-placeholder-mark" aria-hidden="true" />
        <figcaption>{label}</figcaption>
      </div>
      <figcaption className="aan-photo-note">Fotografía pendiente. Este recuadro no representa una escena del ministerio.</figcaption>
    </figure>
  );
};

const shortenDescription = (value) => {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (text.length <= 220) return text;
  return `${text.slice(0, 217).trim()}…`;
};

const VideoStory = ({ item, featured = false }) => {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef(null);
  const youtubeId = item.type === 'youtube' ? youtubeIdFrom(item) : item.id || '';
  const isFile = item.type === 'file' && item.src;
  const canPlay = Boolean(youtubeId || isFile);
  const portrait = item.orientation === 'portrait';

  if (!canPlay) return null;

  const label = item.title || 'Ver testimonio';
  const description = shortenDescription(item.description);
  const frameClass = portrait ? ' is-portrait' : ' is-landscape';

  return (
    <article className={`aan-video-feature${featured ? ' is-featured' : ''}${portrait ? ' is-portrait' : ''}`}>
      {playing ? (
        <div className={`aan-player${frameClass}`}>
          {youtubeId && !isFile ? (
            <iframe
              title={label}
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&playsinline=1`}
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <video
              ref={videoRef}
              src={item.src}
              poster={item.poster || undefined}
              controls
              playsInline
              preload="none"
            >
              Tu navegador no puede reproducir este video.
            </video>
          )}
        </div>
      ) : (
        <button
          type="button"
          className={`aan-video-thumb${frameClass}`}
          onClick={() => setPlaying(true)}
          aria-label={`Ver ${label}`}
        >
          {item.poster ? (
            <img src={item.poster} alt="" loading="lazy" decoding="async" />
          ) : youtubeId ? (
            <YouTubeThumbnail videoId={youtubeId} src={item.thumbnail} alt="" />
          ) : (
            <span className="aan-video-fallback" aria-hidden="true" />
          )}
          <span className="aan-play" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
              <path d="M5.2 3.4v11.2L14.6 9 5.2 3.4z" />
            </svg>
          </span>
        </button>
      )}
      {(item.title || description || item.country) && (
        <div className="aan-video-meta">
          {item.country ? <p className="aan-country">{item.country}</p> : null}
          {item.title ? <h3>{item.title}</h3> : null}
          {description ? <p>{description}</p> : null}
        </div>
      )}
    </article>
  );
};

const AyudaAlNecesitadoPage = () => {
  const [shareStatus, setShareStatus] = useState('');
  const [testimonialState, setTestimonialState] = useState('loading');
  const [playlistVideos, setPlaylistVideos] = useState([]);
  const localVideos = useMemo(
    () => (AYUDA.videos || []).filter((item) => item && (item.type === 'youtube' || item.type === 'file')),
    []
  );
  const videos = playlistVideos.length > 0 ? playlistVideos : localVideos;

  useEffect(() => {
    let cancelled = false;
    const loadTestimonials = async () => {
      try {
        const response = await fetch('/api/media/testimonials', {
          headers: { Accept: 'application/json' },
        });
        const contentType = response.headers.get('content-type') || '';
        if (!response.ok || !contentType.includes('application/json')) {
          throw new Error('unavailable');
        }
        const data = await response.json();
        if (cancelled) return;
        const items = Array.isArray(data.videos)
          ? data.videos
              .filter((video) => video && video.id && /^[\w-]{11}$/.test(video.id))
              .map((video) => ({
                id: video.id,
                type: 'youtube',
                youtubeId: video.id,
                title: video.title || '',
                description: video.description || '',
                thumbnail: video.thumbnail || '',
                orientation: video.orientation === 'portrait' ? 'portrait' : 'landscape',
              }))
          : [];
        setPlaylistVideos(items);
        if (!data.configured) {
          setTestimonialState(items.length || localVideos.length ? 'ready' : 'unconfigured');
        } else if (items.length === 0) {
          setTestimonialState(localVideos.length ? 'ready' : 'empty');
        } else {
          setTestimonialState('ready');
        }
      } catch {
        if (!cancelled) {
          setPlaylistVideos([]);
          setTestimonialState(localVideos.length ? 'ready' : 'error');
        }
      }
    };
    loadTestimonials();
    return () => {
      cancelled = true;
    };
  }, [localVideos.length]);
  const photographs = AYUDA.impact?.photographs || [];
  const countries = AYUDA.impact?.countries || [];
  const updates = AYUDA.impact?.updates || [];
  const stories = AYUDA.impact?.stories || [];
  const methods = AYUDA.donations?.methods || [];
  const contactEmail = AYUDA.donations?.contactEmail || CHURCH.email;
  const hasImpact =
    photographs.length > 0 || countries.length > 0 || updates.length > 0 || stories.length > 0;

  const shareMinistry = useCallback(async () => {
    const url = window.location.href.split('#')[0];
    const payload = {
      title: 'Ayuda al Necesitado — Obra de Adulam',
      text: 'Conoce el ministerio Ayuda al Necesitado de Obra de Adulam.',
      url,
    };
    try {
      if (navigator.share) {
        await navigator.share(payload);
        setShareStatus('Gracias por compartir este ministerio.');
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareStatus('El enlace quedó copiado. Puedes compartirlo con otras personas.');
    } catch {
      setShareStatus('Puedes copiar el enlace de esta página para compartirla.');
    }
  }, []);

  return (
    <div className="aan-page">
      <Seo
        title="Ayuda al Necesitado"
        description="Ayuda al Necesitado de Obra de Adulam: el amor de Cristo en acción, llevando esperanza y sirviendo a quienes más lo necesitan en Latinoamérica."
        path="/ayuda-al-necesitado"
        image="/community.jpg"
      />

      <section className="aan-hero aan-section" aria-labelledby="aan-hero-title">
        <div className="container-site aan-hero-grid">
          <Reveal>
            <p className="aan-kicker">Ayuda al Necesitado</p>
            <h1 id="aan-hero-title">El amor de Cristo en acción.</h1>
            <p className="aan-lead">
              Llevando esperanza, compartiendo el evangelio y sirviendo a quienes más lo
              necesitan en Latinoamérica.
            </p>
            <div className="aan-actions">
              <a href="#donar" className="btn-primary uppercase tracking-[0.14em]">
                Quiero donar
              </a>
              <a href="#mision" className="btn-ghost uppercase tracking-[0.14em]">
                Conoce nuestra misión
              </a>
            </div>
          </Reveal>
          <Reveal delay={2}>
            <MinistryPhoto
              src={AYUDA.hero.image}
              srcSet={AYUDA.hero.imageSrcSet}
              webpSrcSet={AYUDA.hero.imageWebpSrcSet}
              alt={AYUDA.hero.imageAlt}
              note={AYUDA.hero.imageNote}
              label={AYUDA.hero.placeholderLabel}
              sizes="(max-width: 1023px) 92vw, 480px"
              priority
            />
          </Reveal>
        </div>
      </section>

      <section id="vision" className="aan-vision aan-section" aria-labelledby="aan-vision-title">
        <div className="container-site aan-vision-grid">
          <Reveal>
            <p className="eyebrow">Visión</p>
            <h2 id="aan-vision-title" className="mt-4">
              No solo con palabras, sino con hechos.
            </h2>
            <figure className="aan-quote mt-10">
              <blockquote>
                «Hijitos míos, no amemos de palabra ni de lengua, sino de hecho y en verdad.»
              </blockquote>
              <footer>1 Juan 3:18 · Reina-Valera 1960</footer>
            </figure>
          </Reveal>
          <Reveal delay={2} className="aan-prose">
            <p>
              Como iglesia, creemos que el evangelio no solamente se anuncia con nuestras
              palabras, sino que también se demuestra a través de nuestras acciones.
            </p>
            <p>
              Dios nos ha llamado a cuidar del pobre, servir al necesitado y extender Su amor
              a quienes atraviesan momentos de dificultad.
            </p>
            <p>
              Ayuda al Necesitado nace de esta convicción: llevar esperanza a personas y
              comunidades de Latinoamérica, atendiendo sus necesidades y compartiendo las
              buenas nuevas de Jesucristo.
            </p>
            <p>
              Nuestro deseo es que cada persona pueda experimentar el amor de Dios de una
              manera tangible y conocer la esperanza que encontramos en Cristo.
            </p>
            <p>
              «Pero el que tiene bienes de este mundo y ve a su hermano tener necesidad, y
              cierra contra él su corazón, ¿cómo mora el amor de Dios en él?»
              <span className="aan-cite">1 Juan 3:17 · Reina-Valera 1960</span>
            </p>
            <p className="aan-quiet">
              Si deseas acompañar esta misión, puedes hacerlo con generosidad.{' '}
              <a href="#donar" className="aan-text-link">
                Ver cómo participar
              </a>
            </p>
          </Reveal>
        </div>
      </section>

      <section className="aan-band aan-scripture-band aan-section" aria-label="Proverbios 19:17">
        <div className="container-site">
          <Reveal>
            <blockquote>
              «A Jehová presta el que da al pobre, y el bien que ha hecho, se lo volverá a pagar.»
            </blockquote>
            <cite>Proverbios 19:17 · Reina-Valera 1960</cite>
          </Reveal>
        </div>
      </section>

      <section id="mision" className="aan-mission aan-section" aria-labelledby="aan-mission-title">
        <div className="container-site">
          <Reveal className="aan-mission-intro">
            <p className="eyebrow">Misión</p>
            <h2 id="aan-mission-title" className="mt-4">
              Dos expresiones de un mismo amor.
            </h2>
            <p>
              Servir a quien lo necesita y compartir el evangelio son dos expresiones del
              mismo amor de Cristo.
            </p>
          </Reveal>

          <Reveal className="aan-spread">
            <MinistryPhoto
              className="aan-mission-photo"
              src={AYUDA.mission.serveImage}
              srcSet={AYUDA.mission.serveImageSrcSet}
              webpSrcSet={AYUDA.mission.serveImageWebpSrcSet}
              alt={AYUDA.mission.serveImageAlt}
              note={AYUDA.mission.serveImageNote}
              label={AYUDA.mission.servePlaceholder}
            />
            <div>
              <p className="eyebrow">Servicio</p>
              <h3 className="mt-3">Servir al necesitado</h3>
              <p>
                Demostramos el amor de Cristo mediante ayuda práctica a personas y familias
                que atraviesan circunstancias difíciles.
              </p>
              <p className="aan-verse">
                «Porque tuve hambre, y me disteis de comer; tuve sed, y me disteis de beber;
                fui forastero, y me recogisteis; estuve desnudo, y me cubristeis; enfermo, y
                me visitasteis; en la cárcel, y vinisteis a mí.»
              </p>
              <p className="aan-verse">
                «Y respondiendo el Rey, les dirá: De cierto os digo que en cuanto lo hicisteis
                a uno de estos mis hermanos más pequeños, a mí lo hicisteis.»
              </p>
              <span className="aan-cite">Mateo 25:35–40 · Reina-Valera 1960</span>
            </div>
          </Reveal>

          <Reveal className="aan-spread aan-spread-reverse">
            <MinistryPhoto
              className="aan-mission-photo"
              src={AYUDA.mission.gospelImage}
              srcSet={AYUDA.mission.gospelImageSrcSet}
              webpSrcSet={AYUDA.mission.gospelImageWebpSrcSet}
              alt={AYUDA.mission.gospelImageAlt}
              note={AYUDA.mission.gospelImageNote}
              label={AYUDA.mission.gospelPlaceholder}
            />
            <div>
              <p className="eyebrow">Evangelio</p>
              <h3 className="mt-3">Compartir el evangelio</h3>
              <p>
                Compartimos el mensaje de salvación, esperanza y el amor de Jesucristo, para
                que las personas puedan conocer las buenas nuevas.
              </p>
              <p className="aan-verse">
                «Por tanto, id, y haced discípulos a todas las naciones, bautizándolos en el
                nombre del Padre, y del Hijo, y del Espíritu Santo; enseñándoles que guarden
                todas las cosas que os he mandado; y he aquí yo estoy con vosotros todos los
                días, hasta el fin del mundo.»
              </p>
              <span className="aan-cite">Mateo 28:19–20 · Reina-Valera 1960</span>
            </div>
          </Reveal>

          <Reveal className="aan-dignity">
            La ayuda se ofrece con dignidad y compasión. Recibir asistencia no requiere
            adoptar las creencias de la iglesia. Cada persona es recibida con respeto, y el
            evangelio se comparte como una invitación, nunca como una condición para ser
            atendido.
          </Reveal>

          {(AYUDA.gallery || []).length > 0 ? (
            <Reveal className="aan-still-life">
              <p className="aan-photo-note">
                Imágenes ilustrativas de archivo sobre alimento, oración y generosidad. No
                documentan actividades del ministerio.
              </p>
              <div className="aan-still-grid">
                {AYUDA.gallery.map((photo) => (
                  <MinistryPhoto
                    key={photo.src}
                    src={photo.src}
                    srcSet={photo.srcSet}
                    webpSrcSet={photo.webpSrcSet}
                    alt={photo.alt}
                    sizes="(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 280px"
                  />
                ))}
              </div>
            </Reveal>
          ) : null}
        </div>
      </section>

      <section className="aan-videos aan-section" aria-labelledby="aan-videos-title">
        <div className="container-site">
          <Reveal>
            <p className="eyebrow text-brass-soft">Testimonios</p>
            <h2 id="aan-videos-title" className="mt-4">
              Vidas que cuentan una historia.
            </h2>
            <p className="aan-section-lead">
              Cada historia nos recuerda que detrás de cada acto de generosidad hay una vida,
              una familia y una oportunidad de compartir el amor de Cristo.
            </p>
          </Reveal>

          {testimonialState === 'loading' ? (
            <div className="aan-empty-stage" role="status">
              <p className="aan-country">Testimonios</p>
              <p>Preparando las historias en video.</p>
            </div>
          ) : null}

          {testimonialState === 'error' ? (
            <div className="aan-empty-stage" role="status">
              <p className="aan-country">Testimonios</p>
              <p>Los testimonios no se pudieron cargar en este momento. Inténtalo de nuevo más tarde.</p>
            </div>
          ) : null}

          {testimonialState === 'unconfigured' || testimonialState === 'empty' ? (
            <div className="aan-empty-stage">
              <p className="aan-country">Espacio reservado</p>
              <p>
                Los testimonios en video se publicarán aquí cuando el ministerio los
                comparta. Hasta entonces, este espacio permanece en espera de esas historias.
              </p>
            </div>
          ) : null}

          {testimonialState === 'ready' && videos.length > 0 ? (
            <div className={`aan-video-gallery${videos.length > 1 ? ' has-more' : ''}`}>
              <VideoStory item={videos[0]} featured />
              {videos.length > 1 ? (
                <div className="aan-video-list">
                  {videos.slice(1).map((item) => (
                    <VideoStory key={item.id || item.src || item.youtubeId || item.youtubeUrl} item={item} />
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      <section className="aan-impact aan-section" aria-labelledby="aan-impact-title">
        <div className="container-site">
          <Reveal>
            <p className="eyebrow">Impacto</p>
            <h2 id="aan-impact-title" className="mt-4">
              Llevando esperanza más allá de nuestras fronteras.
            </h2>
            <p className="aan-impact-lead">
              Desde nuestra comunidad hasta Latinoamérica, buscamos extender el amor de
              Cristo a quienes más lo necesitan. Nuestra labor se ha enfocado principalmente
              en El Salvador, Honduras y Nicaragua, llevando ayuda y compartiendo las buenas
              nuevas de Jesucristo.
            </p>
          </Reveal>

          <Reveal delay={1}>
            <LatinAmericaMap />
            <p className="aan-map-close">Un mismo evangelio. Un mismo amor. Sin fronteras.</p>
          </Reveal>

          {hasImpact && (
            <div className="mt-10">
              {photographs.length > 0 && (
                <div className="aan-photo-grid">
                  {photographs.map((photo) => (
                    <figure key={photo.src}>
                      <img
                        src={photo.src}
                        srcSet={photo.srcSet || undefined}
                        alt={photo.alt || ''}
                        loading="lazy"
                        decoding="async"
                      />
                      {photo.caption ? <figcaption>{photo.caption}</figcaption> : null}
                    </figure>
                  ))}
                </div>
              )}

              {countries.length > 0 && (
                <div className="mt-12">
                  <h3 className="font-display text-3xl">Países</h3>
                  <ul className="aan-country-list">
                    {countries.map((country) => (
                      <li key={country}>{country}</li>
                    ))}
                  </ul>
                </div>
              )}

              {updates.length > 0 && (
                <div className="mt-12">
                  <h3 className="font-display text-3xl">Actualizaciones</h3>
                  <div className="aan-updates">
                    {updates.map((update) => (
                      <article key={`${update.date || ''}-${update.title}`}>
                        {update.date ? (
                          <time dateTime={update.date}>
                            {new Date(`${update.date}T00:00:00`).toLocaleDateString('es-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </time>
                        ) : null}
                        {update.title ? <h4>{update.title}</h4> : null}
                        {update.body ? <p>{update.body}</p> : null}
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {stories.length > 0 && (
                <div className="mt-12">
                  <h3 className="font-display text-3xl">Relatos</h3>
                  <div className="aan-stories">
                    {stories.map((story) => (
                      <article key={story.title}>
                        {story.image ? (
                          <img
                            src={story.image}
                            srcSet={story.imageSrcSet || undefined}
                            alt={story.imageAlt || ''}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : null}
                        {story.title ? <h4>{story.title}</h4> : null}
                        {story.body ? <p>{story.body}</p> : null}
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section id="donar" className="aan-donate aan-section" aria-labelledby="aan-donate-title">
        <div className="container-site aan-donate-panel">
          <Reveal>
            <p className="eyebrow">Generosidad</p>
            <h2 id="aan-donate-title" className="mt-4">
              Tu generosidad puede llevar esperanza.
            </h2>
            <p className="mt-5 text-lg text-ink/70">
              Cada contribución nos permite continuar sirviendo, compartiendo el evangelio y
              extendiendo el amor de Cristo a quienes lo necesitan. Te invitamos a ser parte
              de esta misión.
            </p>
            <p className="mt-5 text-ink/65">
              Para diezmos y ofrendas generales, visita{' '}
              <Link to="/donate" className="aan-text-link">
                Diezmos y Ofrendas
              </Link>
              .
            </p>
          </Reveal>

          <Reveal delay={2}>
            {methods.length === 0 ? (
              <div className="aan-pending">
                <h3>{AYUDA.donations.pendingTitle}</h3>
                <p className="mt-3 text-ink/70">{AYUDA.donations.pendingMessage}</p>
              </div>
            ) : (
              <div>
                {methods.map((method) => (
                  <article key={method.id || method.name} className="aan-method">
                    <h3>{method.name}</h3>
                    {method.instructions ? <p className="mt-3 text-ink/70">{method.instructions}</p> : null}
                    {Array.isArray(method.details) && method.details.length > 0 ? (
                      <dl>
                        {method.details.map((detail) => (
                          <div key={`${detail.label}-${detail.value}`}>
                            <dt>{detail.label}</dt>
                            <dd>{detail.value}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : null}
                    {isHttpUrl(method.link) ? (
                      <a
                        href={method.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary mt-5 inline-flex uppercase tracking-[0.14em]"
                      >
                        {method.linkLabel || 'Continuar'}
                      </a>
                    ) : null}
                  </article>
                ))}
              </div>
            )}

            {AYUDA.donations.designationInstructions ? (
              <div className="mt-8">
                <h3 className="font-display text-2xl">Cómo designar tu donación</h3>
                <p className="mt-3 text-ink/70">{AYUDA.donations.designationInstructions}</p>
              </div>
            ) : (
              <p className="mt-6 text-ink/65">
                Las instrucciones para designar una contribución a Ayuda al Necesitado se
                publicarán junto con los datos de donación confirmados.
              </p>
            )}

            {AYUDA.donations.useOfFunds ? (
              <div className="mt-8">
                <h3 className="font-display text-2xl">Uso de las donaciones</h3>
                <p className="mt-3 text-ink/70">{AYUDA.donations.useOfFunds}</p>
              </div>
            ) : (
              <p className="mt-6 text-ink/65">
                Si deseas saber cómo se utilizan las contribuciones, la iglesia puede
                orientarte directamente.
              </p>
            )}

            <div className="mt-8">
              <h3 className="font-display text-2xl">Contacto</h3>
              {AYUDA.donations.contactNote ? (
                <p className="mt-3 text-ink/70">{AYUDA.donations.contactNote}</p>
              ) : null}
              <p className="mt-3 text-ink/70">
                Escribe a{' '}
                <a href={`mailto:${contactEmail}`} className="aan-text-link">
                  {contactEmail}
                </a>{' '}
                o usa el formulario de contacto al visitarnos.
              </p>
              <div className="aan-actions">
                <Link to="/visit" className="btn-primary uppercase tracking-[0.14em]">
                  Contáctanos
                </Link>
                <a href={`mailto:${contactEmail}`} className="btn-ghost uppercase tracking-[0.14em]">
                  Escribir a la iglesia
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="aan-close aan-section" aria-labelledby="aan-close-title">
        <div className="container-site">
          <Reveal className="aan-close-grid">
            <div>
              <p className="eyebrow text-brass-soft">Participa</p>
              <h2 id="aan-close-title" className="mt-4">
                El amor se demuestra también con hechos.
              </h2>
              <p>
                Te invitamos a participar de esta misión con generosidad, con oración y
                compartiendo este llamado con otras personas.
              </p>
              <blockquote>
                «Hijitos míos, no amemos de palabra ni de lengua, sino de hecho y en verdad.»
                <cite>1 Juan 3:18 · Reina-Valera 1960</cite>
              </blockquote>
              <div className="aan-close-actions">
                <a href="#donar" className="btn-light uppercase tracking-[0.14em]">
                  Quiero donar
                </a>
                <Link to="/prayer" className="btn-secondary text-white uppercase tracking-[0.14em]">
                  Orar por esta misión
                </Link>
                <button
                  type="button"
                  onClick={shareMinistry}
                  className="btn-secondary text-white uppercase tracking-[0.14em]"
                >
                  Compartir
                </button>
              </div>
              <p className="aan-share-status" role="status" aria-live="polite">
                {shareStatus}
              </p>
            </div>
            <div className="aan-close-ways">
              <p>
                <strong>Generosidad</strong>
                Una contribución puede acompañar el servicio y el anuncio del evangelio.
              </p>
              <p>
                <strong>Oración</strong>
                Puedes orar por las personas a quienes este ministerio desea servir.
              </p>
              <p>
                <strong>Compartir</strong>
                Comparte esta página con quienes deseen conocer esta misión.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default AyudaAlNecesitadoPage;
