import React from 'react';
import { Link } from 'react-router-dom';
import Reveal from './Reveal';
import Seo from './Seo';
import HomeHero from './HomeHero';
import LatestServicesSection from './LatestServicesSection';
import WorshipMusicSection from './WorshipMusicSection';
import { CHURCH } from '../config/church';
import './HomePage.css';

const HomePage = () => {
  return (
    <div className="home-editorial overflow-x-hidden bg-paper">
      <Seo
        title={`${CHURCH.name} - ${CHURCH.tagline}`}
        description={`Descubre Obra de Adulam, una iglesia en Richmond, CA, donde puedes encontrar a Dios, comunidad y crecimiento en la fe. Servicios dominicales a las ${CHURCH.serviceTime}.`}
        path="/"
        image="/community.jpg"
      />

      {/* 1. Homepage hero */}
      <HomeHero />

      {/* 2. Welcome / identity */}
      <section className="home-welcome relative bg-paper">
        <div className="container-site">
          <div className="grid items-start gap-5 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow">Bienvenido</p>
              <h2 className="display mt-3 max-w-md text-[clamp(1.85rem,3.2vw,2.65rem)] leading-[1.08]">
                Un lugar para encontrar a Dios, comunidad y propósito.
              </h2>
            </Reveal>
            <Reveal className="lg:col-span-6 lg:col-start-7" delay={2}>
              <p className="max-w-xl text-base leading-relaxed text-ink/70 md:text-lg">
                Somos una iglesia que cree en el poder transformador del evangelio de
                Jesucristo. Nuestra misión es glorificar a Dios haciendo discípulos —
                creando un espacio donde todos se sientan bienvenidos y la fe crezca
                a través de la adoración, el servicio y la comunidad.
              </p>
              <Link to="/about" className="link-underline mt-4 inline-flex text-ocean">
                Conoce más sobre nosotros
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Service times + location */}
      <section className="home-visit relative bg-paper">
        <div className="container-site">
          <div className="grid items-start gap-10 border-t border-ink/10 pt-8 lg:grid-cols-12 lg:gap-14 lg:pt-10">
            <Reveal className="lg:col-span-6">
              <div className="grid items-end gap-6 sm:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] sm:gap-8">
                <div className="home-visit-photo relative overflow-hidden">
                  <img
                    src="/service.jpg"
                    alt="Servicio de adoración en Obra de Adulam"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="pb-1">
                  <p className="eyebrow text-brass">Este domingo</p>
                  <p className="mt-2 font-display text-[clamp(2.6rem,5vw,4.25rem)] leading-none text-ink">
                    {CHURCH.serviceTime}
                  </p>
                  <p className="mt-3 max-w-sm text-ink/70">
                    {CHURCH.serviceDay} · {CHURCH.addressShort}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link to="/visit" className="btn-primary !px-6 !py-3 uppercase tracking-[0.12em]">
                      Cómo llegar
                    </Link>
                    <a
                      href={CHURCH.mapsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost !px-6 !py-3 uppercase tracking-[0.12em]"
                    >
                      Abrir mapa
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-6 lg:col-start-7" delay={2}>
              <p className="eyebrow">Qué esperar</p>
              <h3 className="display mt-3 text-[clamp(1.7rem,2.6vw,2.25rem)] leading-tight">
                Ven como estás. Quédate como familia.
              </h3>
              <ul className="mt-5 divide-y divide-ink/10 text-ink/70">
                <li className="py-3.5">
                  <span className="block font-medium text-ink">Adoración viva</span>
                  Un tiempo íntimo para encontrar la presencia de Dios.
                </li>
                <li className="py-3.5">
                  <span className="block font-medium text-ink">Enseñanza bíblica</span>
                  Palabra clara y profunda para tu caminar diario.
                </li>
                <li className="py-3.5">
                  <span className="block font-medium text-ink">Cuidado de niños</span>
                  Espacio especial para los más pequeños durante el servicio.
                </li>
                <li className="py-3.5">
                  <span className="block font-medium text-ink">Estacionamiento gratuito</span>
                  Amplio espacio disponible en el lugar.
                </li>
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. Vision / mission */}
      <section className="home-vision relative bg-paper">
        <div className="container-site">
          <Reveal className="grid gap-6 border-y border-ink/10 py-8 md:grid-cols-12 md:items-end md:gap-10 md:py-10">
            <div className="md:col-span-6">
              <p className="eyebrow">Nuestra visión</p>
              <blockquote className="mt-3 max-w-2xl font-display text-[clamp(1.7rem,3.1vw,2.55rem)] italic leading-[1.18] text-ink">
                “Llamados a enseñar y ejercer el sacerdocio de Dios en los últimos tiempos.”
              </blockquote>
            </div>
            <div className="md:col-span-6 md:col-start-7">
              <p className="max-w-md text-base leading-relaxed text-ink/70">
                Existimos para glorificar a Dios, formar discípulos y servir a nuestra
                comunidad con amor. Creemos que cada persona puede encontrar restauración,
                propósito y esperanza en Cristo.
              </p>
              <Link
                to="/about"
                className="btn-ghost mt-5 inline-flex uppercase tracking-[0.14em]"
              >
                Nuestras creencias
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Latest services (YouTube) */}
      <LatestServicesSection />

      {/* 6. Worship & music (YouTube playlist) */}
      <WorshipMusicSection />

      {/* 7. Events */}
      <section className="home-events relative bg-paper">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <Reveal>
              <p className="eyebrow">Próximos eventos</p>
              <h2 className="display mt-3 text-[clamp(1.85rem,3.2vw,2.65rem)] leading-[1.08]">
                Vive la fe en comunidad.
              </h2>
            </Reveal>
            <Reveal delay={2}>
              <Link to="/events" className="link-underline text-ocean">
                Ver todos los eventos
              </Link>
            </Reveal>
          </div>

          <Reveal className="mt-8 grid items-center gap-7 md:grid-cols-12 md:gap-8" delay={1}>
            <div className="home-events-photo media-zoom relative aspect-[16/10] overflow-hidden bg-sand-soft md:col-span-6">
              <img
                src="/Orange and Blue Modern Festive Worship Event Instagram Post.jpg"
                alt="Eventos especiales de Obra de Adulam"
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="md:col-span-6">
              <p className="text-sm uppercase tracking-[0.2em] text-ocean">Comunidad</p>
              <h3 className="display mt-3 text-[clamp(1.6rem,2.5vw,2.15rem)] leading-tight">
                Mantente al día con lo que Dios está haciendo
              </h3>
              <p className="mt-4 max-w-lg leading-relaxed text-ink/65">
                Estamos preparando tiempos especiales de ministración, comunión y
                servicio. Síguenos en redes o únete a nosotros cada domingo.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/events" className="btn-primary uppercase tracking-[0.12em]">
                  Explorar eventos
                </Link>
                <Link to="/visit" className="btn-ghost uppercase tracking-[0.12em]">
                  Visítanos
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. Invitation */}
      <section className="home-invitation relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0">
          <img
            src="/community.jpg"
            alt=""
            className="h-full w-full object-cover opacity-25"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-ink/78" />
        </div>
        <div className="container-site relative z-10">
          <Reveal className="max-w-3xl">
            <p className="eyebrow text-brass-soft">Te esperamos</p>
            <h2 className="display mt-3 max-w-xl text-[clamp(1.85rem,3.2vw,2.75rem)] leading-[1.08] text-white">
              Da el siguiente paso. Hay un lugar para ti aquí.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
              Ya sea tu primera visita, una petición de oración o el deseo de servir —
              queremos caminar contigo.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link to="/visit" className="btn-light whitespace-nowrap uppercase tracking-[0.14em]">
                Planifica Tu Visita
              </Link>
              <Link
                to="/prayer"
                className="btn-secondary whitespace-nowrap text-white uppercase tracking-[0.14em]"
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
