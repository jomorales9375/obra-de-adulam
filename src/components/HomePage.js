import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import OptimizedVideo from './OptimizedVideo';
import Reveal from './Reveal';
import Seo from './Seo';
import LatestServicesSection from './LatestServicesSection';
import WorshipMusicSection from './WorshipMusicSection';
import { CHURCH } from '../config/church';

const HomePage = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [heroReady, setHeroReady] = useState(false);

  useEffect(() => {
    const mobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
    setIsMobile(mobile);
    const timer = setTimeout(() => setHeroReady(true), 60);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="overflow-x-hidden bg-paper">
      <Seo
        title={`${CHURCH.name} - ${CHURCH.tagline}`}
        description={`Descubre Obra de Adulam, una iglesia en Richmond, CA, donde puedes encontrar a Dios, comunidad y crecimiento en la fe. Servicios dominicales a las ${CHURCH.serviceTime}.`}
        path="/"
        image="/community.jpg"
      />

      {/* 1. Immersive hero */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-ink text-white">
        <div className="absolute inset-0">
          <img
            src="/community.jpg"
            alt=""
            className={`h-full w-full object-cover transition-transform duration-[2.4s] ease-cinematic ${
              heroReady ? 'scale-100' : 'scale-110'
            }`}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          {!isMobile && (
            <div className="absolute inset-0">
              <OptimizedVideo
                src="/videos/church-background-optimized.mp4"
                fallbackSrc="/videos/church-background-compressed.mp4"
                poster="/community.jpg"
                className="h-full w-full object-cover"
              />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-transparent" />
        </div>

        <div className="container-site relative z-10 pb-20 pt-32 md:pb-28 md:pt-40">
          <div
            className={`max-w-4xl transition-all duration-1000 ease-cinematic ${
              heroReady ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            <p className="font-display text-4xl italic text-white/90 sm:text-5xl md:text-6xl lg:text-7xl">
              Obra de Adulam
            </p>
            <h1 className="mt-5 font-sans text-display-md font-semibold uppercase tracking-[0.04em] text-white md:mt-6">
              Encuentra a Dios.
              <br />
              Encuentra hogar.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              Una comunidad en Richmond donde la adoración, la enseñanza y la comunión
              te invitan a crecer en fe.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link to="/visit" className="btn-light uppercase tracking-[0.14em]">
                Planifica Tu Visita
              </Link>
              <Link
                to="/about"
                className="btn-secondary text-white uppercase tracking-[0.14em]"
              >
                Conoce Nuestra Historia
              </Link>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-paper" />
      </section>

      {/* 2. Welcome / identity */}
      <section className="relative bg-paper pb-8 pt-6 md:pb-10 md:pt-8">
        <div className="container-site">
          <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow">Bienvenido</p>
              <h2 className="display mt-4 text-display-md">
                Un lugar para encontrar a Dios, comunidad y propósito.
              </h2>
            </Reveal>
            <Reveal className="lg:col-span-6 lg:col-start-7" delay={2}>
              <p className="text-lg leading-relaxed text-ink/70 md:text-xl">
                Somos una iglesia que cree en el poder transformador del evangelio de
                Jesucristo. Nuestra misión es glorificar a Dios haciendo discípulos —
                creando un espacio donde todos se sientan bienvenidos y la fe crezca
                a través de la adoración, el servicio y la comunidad.
              </p>
              <Link to="/about" className="link-underline mt-8 inline-flex text-ocean">
                Conoce más sobre nosotros
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Service times + location */}
      <section className="relative overflow-hidden bg-paper py-20 md:py-28">
        <div className="container-site">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-6">
            <Reveal className="relative min-h-[28rem] overflow-hidden bg-ink text-white lg:col-span-7">
              <img
                src="/service.jpg"
                alt="Servicio de adoración en Obra de Adulam"
                className="absolute inset-0 h-full w-full object-cover opacity-50"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
              <div className="relative z-10 flex h-full flex-col justify-end p-8 md:p-12">
                <p className="eyebrow text-brass-soft">Este domingo</p>
                <p className="mt-4 font-display text-5xl md:text-6xl">{CHURCH.serviceTime}</p>
                <p className="mt-3 max-w-md text-white/75">
                  {CHURCH.serviceDay} · {CHURCH.addressShort}
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link to="/visit" className="btn-light !px-6 !py-3 uppercase tracking-[0.12em]">
                    Cómo llegar
                  </Link>
                  <a
                    href={CHURCH.mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-white !px-6 !py-3 uppercase tracking-[0.12em]"
                  >
                    Abrir mapa
                  </a>
                </div>
              </div>
            </Reveal>

            <Reveal className="flex flex-col justify-between bg-sand-soft p-8 md:p-10 lg:col-span-5" delay={2}>
              <div>
                <p className="eyebrow">Qué esperar</p>
                <h3 className="display mt-4 text-3xl md:text-4xl">
                  Ven como estás. Quédate como familia.
                </h3>
                <ul className="mt-8 space-y-5 text-ink/70">
                  <li className="border-t border-ink/10 pt-5">
                    <span className="block font-medium text-ink">Adoración viva</span>
                    Un tiempo íntimo para encontrar la presencia de Dios.
                  </li>
                  <li className="border-t border-ink/10 pt-5">
                    <span className="block font-medium text-ink">Enseñanza bíblica</span>
                    Palabra clara y profunda para tu caminar diario.
                  </li>
                  <li className="border-t border-ink/10 pt-5">
                    <span className="block font-medium text-ink">Cuidado de niños</span>
                    Espacio especial para los más pequeños durante el servicio.
                  </li>
                  <li className="border-t border-ink/10 pt-5">
                    <span className="block font-medium text-ink">Estacionamiento gratuito</span>
                    Amplio espacio disponible en el lugar.
                  </li>
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. Vision / mission */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0">
          <img
            src="/teaching.jpg"
            alt=""
            className="h-full w-full object-cover opacity-25"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink/92 to-ocean/40" />
        </div>
        <div className="container-site relative z-10 py-24 md:py-32">
          <Reveal className="mx-auto max-w-4xl text-center">
            <p className="eyebrow text-brass-soft">Nuestra visión</p>
            <blockquote className="mt-8 font-display text-display-md italic text-white">
              “Llamados a enseñar y ejercer el sacerdocio de Dios en los últimos tiempos.”
            </blockquote>
            <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-white/70">
              Existimos para glorificar a Dios, formar discípulos y servir a nuestra
              comunidad con amor. Creemos que cada persona puede encontrar restauración,
              propósito y esperanza en Cristo.
            </p>
            <Link
              to="/about"
              className="btn-secondary mt-10 inline-flex text-white uppercase tracking-[0.14em]"
            >
              Nuestras creencias
            </Link>
          </Reveal>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-paper" />
      </section>

      {/* 5. Community & ministries */}
      <section className="relative bg-paper py-20 md:py-28">
        <div className="container-site">
          <Reveal className="mb-14 max-w-3xl">
            <p className="eyebrow">Comunidad y ministerios</p>
            <h2 className="display mt-4 text-display-md">
              Fe que se vive juntos.
            </h2>
            <p className="mt-5 max-w-2xl text-lg text-ink/65">
              Desde la adoración hasta el servicio, cada ministerio es una puerta para
              pertenecer, crecer y bendecir a otros.
            </p>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-12 md:gap-6">
            <Reveal className="media-zoom relative min-h-[22rem] md:col-span-7 md:min-h-[30rem]">
              <img
                src="/Comunidad.jpg"
                alt="Comunidad reunida en Obra de Adulam"
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-8 md:p-10">
                <h3 className="font-display text-3xl text-white md:text-4xl">Comunidad</h3>
                <p className="mt-3 max-w-md text-white/75">
                  Un hogar espiritual donde encontrarás amor, apoyo y crecimiento.
                </p>
              </div>
            </Reveal>

            <div className="grid gap-5 md:col-span-5">
              <Reveal className="media-zoom relative min-h-[14rem]" delay={1}>
                <img
                  src="/Enseñanza.jpg"
                  alt="Enseñanza bíblica"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
                <div className="absolute bottom-0 left-0 p-7">
                  <h3 className="font-display text-2xl text-white">Enseñanza</h3>
                  <p className="mt-2 text-sm text-white/75">
                    Sermones y estudios que forman discípulos maduros.
                  </p>
                </div>
              </Reveal>
              <Reveal className="media-zoom relative min-h-[14rem]" delay={2}>
                <img
                  src="/Servicio.jpg"
                  alt="Servicio y ministerio"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
                <div className="absolute bottom-0 left-0 p-7">
                  <h3 className="font-display text-2xl text-white">Servicio</h3>
                  <p className="mt-2 text-sm text-white/75">
                    Oportunidades para servir a Dios y a la comunidad.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Latest services (YouTube) */}
      <LatestServicesSection />

      {/* 7. Worship & music (YouTube playlist) */}
      <WorshipMusicSection />

      {/* 8. Events */}
      <section className="relative bg-paper py-20 md:py-28">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <Reveal>
              <p className="eyebrow">Próximos eventos</p>
              <h2 className="display mt-4 text-display-md">Vive la fe en comunidad.</h2>
            </Reveal>
            <Reveal delay={2}>
              <Link to="/events" className="link-underline text-ocean">
                Ver todos los eventos
              </Link>
            </Reveal>
          </div>

          <Reveal className="mt-12 overflow-hidden border border-ink/10 bg-white" delay={1}>
            <div className="grid md:grid-cols-2">
              <div className="media-zoom relative min-h-[16rem] md:min-h-full">
                <img
                  src="/Orange and Blue Modern Festive Worship Event Instagram Post.jpg"
                  alt="Eventos especiales de Obra de Adulam"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-col justify-center p-8 md:p-12">
                <p className="text-sm uppercase tracking-[0.2em] text-ocean">Comunidad</p>
                <h3 className="display mt-3 text-3xl md:text-4xl">
                  Mantente al día con lo que Dios está haciendo
                </h3>
                <p className="mt-5 text-ink/65 leading-relaxed">
                  Estamos preparando tiempos especiales de ministración, comunión y
                  servicio. Síguenos en redes o únete a nosotros cada domingo.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link to="/events" className="btn-primary uppercase tracking-[0.12em]">
                    Explorar eventos
                  </Link>
                  <Link to="/visit" className="btn-ghost uppercase tracking-[0.12em]">
                    Visítanos
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. Invitation */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0">
          <img
            src="/community.jpg"
            alt=""
            className="h-full w-full object-cover opacity-30"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ocean/50" />
        </div>
        <div className="container-site relative z-10 py-24 md:py-32">
          <Reveal className="max-w-3xl">
            <p className="eyebrow text-brass-soft">Te esperamos</p>
            <h2 className="display mt-4 text-display-md text-white">
              Da el siguiente paso. Hay un lugar para ti aquí.
            </h2>
            <p className="mt-6 max-w-xl text-lg text-white/70">
              Ya sea tu primera visita, una petición de oración o el deseo de servir —
              queremos caminar contigo.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link to="/visit" className="btn-light uppercase tracking-[0.14em]">
                Planifica Tu Visita
              </Link>
              <Link
                to="/prayer"
                className="btn-secondary text-white uppercase tracking-[0.14em]"
              >
                Enviar petición de oración
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
