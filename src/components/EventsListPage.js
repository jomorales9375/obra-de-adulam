import React from 'react';
import { Link } from 'react-router-dom';
import PageHero from './PageHero';
import Reveal from './Reveal';
import Seo from './Seo';

const EventsListPage = () => (
  <div className="bg-paper">
    <Seo
      title="Eventos"
      description="Encuentra información sobre los próximos eventos, actividades y servicios especiales de Obra de Adulam en Richmond, CA."
      path="/events"
      image="/Orange and Blue Modern Festive Worship Event Instagram Post.jpg"
    />

    <PageHero
      eyebrow="Calendario"
      title="Eventos que construyen comunidad."
      description="Mantente al día con nuestros próximos encuentros, actividades y servicios especiales."
      image="/Orange and Blue Modern Festive Worship Event Instagram Post.jpg"
    />

    <section className="container-site py-20 md:py-28">
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="font-display text-6xl text-ink/10">01</p>
        <h2 className="display mt-2 text-display-md">No hay eventos programados</h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink/65">
          Actualmente no tenemos eventos listados. Te invitamos a visitarnos en nuestros
          servicios dominicales y a seguirnos para conocer lo que viene.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <Link to="/visit" className="btn-primary uppercase tracking-[0.14em]">
            Visítanos
          </Link>
          <Link to="/" className="btn-ghost uppercase tracking-[0.14em]">
            Ir al inicio
          </Link>
        </div>
      </Reveal>

      <Reveal className="mt-16 border border-ink/10 bg-sand-soft p-8 text-center md:p-12" delay={2}>
        <p className="eyebrow">Próximamente</p>
        <h3 className="display mt-4 text-3xl">Estamos preparando tiempos especiales</h3>
        <p className="mx-auto mt-4 max-w-2xl text-ink/65">
          Síguenos en redes sociales para estar al tanto de las próximas actividades.
        </p>
        <div className="mt-8 flex justify-center gap-6 text-sm">
          <a
            href="https://www.facebook.com/profile.php?id=100093414965081"
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-ocean"
          >
            Facebook
          </a>
          <a
            href="https://www.instagram.com/obradeadulam/"
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-ocean"
          >
            Instagram
          </a>
          <a
            href="https://www.youtube.com/@obradeadulam9857"
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-ocean"
          >
            YouTube
          </a>
        </div>
      </Reveal>
    </section>
  </div>
);

export default EventsListPage;
