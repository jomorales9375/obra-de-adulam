import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import HOME_HERO_MEDIA from '../config/homeHeroMedia';
import './HomeHero.css';

const HomeHero = () => {
  const [ready, setReady] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [collageFit, setCollageFit] = useState({ scale: 1, shift: 0, shiftX: 0 });
  const collageRef = useRef(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setReduceMotion(mediaQuery.matches);

    updateMotionPreference();
    mediaQuery.addEventListener?.('change', updateMotionPreference);

    const timer = window.setTimeout(() => setReady(true), 80);

    let ticking = false;
    const handleScroll = () => {
      if (mediaQuery.matches || ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrollY(window.scrollY);
        ticking = false;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.clearTimeout(timer);
      mediaQuery.removeEventListener?.('change', updateMotionPreference);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    const node = collageRef.current;
    if (!node) return undefined;

    const fitCollage = () => {
      if (window.innerWidth < 1024) {
        setCollageFit((current) => (current.scale === 1 && current.shift === 0 && current.shiftX === 0 ? current : { scale: 1, shift: 0, shiftX: 0 }));
        return;
      }

      const section = node.closest('section');
      const inner = node.firstElementChild;
      if (!section || !inner) return;

      const grid = node.parentElement?.parentElement;
      const previous = inner.style.transform;
      const previousGrid = grid ? grid.style.transform : '';
      inner.style.transform = 'none';
      if (grid) grid.style.transform = 'none';
      const sectionRect = section.getBoundingClientRect();
      const innerRect = inner.getBoundingClientRect();
      const text = section.querySelector('h1')?.parentElement;
      const textRect = text ? text.getBoundingClientRect() : null;
      inner.style.transform = previous;
      if (grid) grid.style.transform = previousGrid;

      const topLimit = sectionRect.top + 96;
      const bottomLimit = sectionRect.bottom - 28;
      const available = bottomLimit - topLimit;
      const needed = innerRect.height;
      const scale = needed > available && available > 0 ? Math.min(1, available / needed) : 1;
      const scaledHeight = needed * scale;
      const textCenter = textRect ? textRect.top + textRect.height / 2 : topLimit + available / 2;
      let centeredTop = textCenter - scaledHeight / 2;
      centeredTop = Math.max(topLimit, Math.min(centeredTop, bottomLimit - scaledHeight));
      const shift = centeredTop - innerRect.top;
      const textLeft = textRect ? textRect.left : innerRect.left;
      const collageRight = innerRect.left + innerRect.width * scale;
      const groupWidth = collageRight - textLeft;
      const shiftX = Math.round((window.innerWidth - groupWidth) / 2 - textLeft);

      setCollageFit((current) => {
        if (
          Math.abs(current.scale - scale) < 0.005 &&
          Math.abs(current.shift - shift) < 0.5 &&
          Math.abs(current.shiftX - shiftX) < 0.5
        ) return current;
        return { scale, shift, shiftX };
      });
    };

    fitCollage();
    const frame = window.requestAnimationFrame(fitCollage);
    window.addEventListener('resize', fitCollage);
    const images = [...node.querySelectorAll('img')];
    images.forEach((image) => image.addEventListener('load', fitCollage));

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', fitCollage);
      images.forEach((image) => image.removeEventListener('load', fitCollage));
    };
  }, []);

  const columnOffsets = useMemo(() => {
    if (reduceMotion) return { left: 0, right: 0 };

    return {
      left: Math.min(scrollY * 0.03, 16),
      right: -Math.min(scrollY * 0.05, 24),
    };
  }, [reduceMotion, scrollY]);

  const heroBgShift = useMemo(() => {
    if (reduceMotion) return { tx: 0, ty: 0 };
    return {
      tx: Math.max(-10, Math.min(10, scrollY * -0.01)),
      ty: Math.max(-10, Math.min(10, scrollY * 0.012)),
    };
  }, [reduceMotion, scrollY]);

  const renderPhotoCard = (photo, index) => (
    <figure
      key={photo.id}
      className={`group relative overflow-hidden bg-sand-soft ${photo.frameClass}`}
      style={
        reduceMotion
          ? undefined
          : {
              opacity: ready ? 1 : 0,
              transform: ready ? 'translateY(0)' : `translateY(${20 + index * 10}px)`,
              transitionDelay: `${120 + index * 90}ms`,
            }
      }
    >
      <img
        src={photo.src}
        alt={photo.alt}
        className={`h-full w-full object-cover transition-transform duration-[1400ms] ease-cinematic group-hover:scale-[1.025] ${photo.objectClass}`}
        loading={photo.priority === 'high' ? 'eager' : 'lazy'}
        fetchPriority={photo.priority === 'high' ? 'high' : 'auto'}
        decoding="async"
        sizes="(max-width: 767px) 50vw, (max-width: 1279px) 38vw, 22vw"
      />
    </figure>
  );

  return (
    <section className="relative overflow-hidden bg-paper text-ink">
      <div
        className={`home-hero-bg ${ready || reduceMotion ? 'is-ready' : ''}`}
        aria-hidden="true"
        style={{
          // CSS vars consumed by HomeHero.css for subtle parallax of the background layers.
          '--hero-bg-tx': `${heroBgShift.tx}px`,
          '--hero-bg-ty': `${heroBgShift.ty}px`,
        }}
      />

      <div className="absolute inset-x-0 top-0 z-[1] h-28 bg-gradient-to-b from-ink/62 via-ink/18 to-transparent lg:h-24 lg:from-ink/40 lg:via-ink/6" />
      <div className="container-site relative z-10">
        <div
          className="grid items-center gap-8 pb-6 pt-28 md:gap-10 md:pb-10 md:pt-32 lg:h-[calc(100svh-1rem)] lg:max-h-[54rem] lg:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)] lg:gap-6 lg:pb-10 lg:pt-24 xl:gap-8"
          style={{ transform: `translateX(${collageFit.shiftX}px)` }}
        >
          <div className="flex items-center lg:min-h-[32rem]">
            <div
              className={`home-hero-copy max-w-[38rem] transition-all duration-1000 ease-cinematic ${
                ready || reduceMotion ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
              }`}
            >
              <p className="eyebrow text-ink/55">Obra de Adulam · Richmond, CA</p>
              <h1 className="display mt-5 max-w-[11.5ch] text-[2.85rem] leading-[0.92] text-ink sm:text-[3.5rem] md:text-[4rem] lg:text-[4.35rem] xl:text-[4.7rem]">
                Encuentra a Dios.
                <span className="block">Encuentra hogar.</span>
              </h1>
              <p className="mt-6 max-w-[34rem] text-base leading-8 text-ink/68 sm:text-lg">
                Una comunidad en Richmond donde la adoración, la enseñanza y la comunión
                te invitan a crecer en fe.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link to="/visit" className="btn-primary !rounded-full !px-8 uppercase tracking-[0.14em] lg:!px-5">
                  Planifica Tu Visita
                </Link>
                <Link
                  to="/about"
                  className="btn-ghost !rounded-full !px-8 uppercase tracking-[0.14em] lg:!px-5"
                >
                  Conoce Nuestra Historia
                </Link>
              </div>
            </div>
          </div>

          <div className="relative flex items-center lg:self-stretch">
            <div ref={collageRef} className="mx-auto w-full max-w-2xl lg:mx-0 lg:max-w-none">
              <div
                className="grid grid-cols-[0.86fr_1.14fr] gap-3 sm:gap-4 lg:gap-4"
                style={{
                  transform: `translateY(${collageFit.shift}px) scale(${collageFit.scale})`,
                  transformOrigin: 'left top',
                }}
              >
                <div
                  className="flex flex-col gap-3 pt-5 transition-transform duration-700 ease-cinematic sm:gap-4 sm:pt-8 lg:gap-4 lg:pt-10"
                  style={reduceMotion ? undefined : { transform: `translateY(${columnOffsets.left}px)` }}
                >
                  {HOME_HERO_MEDIA.leftColumn.map((photo, index) => renderPhotoCard(photo, index))}
                </div>
                <div
                  className="flex flex-col gap-3 transition-transform duration-700 ease-cinematic sm:gap-4 lg:gap-4"
                  style={reduceMotion ? undefined : { transform: `translateY(${columnOffsets.right}px)` }}
                >
                  {HOME_HERO_MEDIA.rightColumn.map((photo, index) => renderPhotoCard(photo, index + 3))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-20 bg-gradient-to-b from-transparent via-paper/66 to-paper md:h-24" />
    </section>
  );
};

export default HomeHero;
