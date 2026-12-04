import React from 'react';
import { useParams, Link } from 'react-router-dom';
import PageHero from './PageHero';
import Reveal from './Reveal';
import Seo from './Seo';

const EVENT_DATA = {
  'visita-apostolica-2025': {
    title: 'Visita Apostólica 2025',
    date1: 'Sábado Julio 26: 6pm',
    date2: 'Domingo Julio 27: 4:30pm',
    address: '255 16th St, Richmond, CA 94801',
    phone: '(415) 827-4473',
    image: '/Orange and Blue Modern Festive Worship Event Instagram Post.jpg',
    maps: 'https://maps.google.com/?q=255+16th+St,+Richmond,+CA+94801',
  },
};

const EventDetailsPage = () => {
  const { slug } = useParams();
  const event = EVENT_DATA[slug];

  if (!event) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-paper px-5 text-center">
        <Seo title="Evento no encontrado" path={`/events/${slug || ''}`} noindex />
        <h1 className="display text-display-md">Evento no encontrado</h1>
        <Link to="/events" className="btn-primary mt-8 uppercase tracking-[0.14em]">
          Volver a eventos
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-paper">
      <Seo
        title={event.title}
        description={`Detalles del evento ${event.title} en Obra de Adulam. ${event.date1}. ${event.address}.`}
        path={`/events/${slug}`}
        image={event.image}
      />

      <PageHero
        eyebrow="Evento especial"
        title={event.title}
        description="Un tiempo especial de ministración, palabra profética y adoración."
        image={event.image}
      />

      <section className="container-site py-20 md:py-28">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="media-zoom relative aspect-[4/3] overflow-hidden lg:col-span-5">
            <img
              src={event.image}
              alt={event.title}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </Reveal>

          <Reveal className="lg:col-span-7" delay={2}>
            <p className="text-sm uppercase tracking-[0.2em] text-ocean">Apostol Andy Zamora</p>
            <h2 className="display mt-3 text-display-md">{event.title}</h2>
            <div className="mt-8 space-y-3 text-lg text-ink/75">
              <p>{event.date1}</p>
              <p>{event.date2}</p>
              <p>{event.address}</p>
              {event.phone && <p>{event.phone}</p>}
            </div>
            <p className="mt-8 max-w-2xl leading-relaxed text-ink/65">
              Prepárate para un fin de semana de bendición, palabra profética y ministración
              especial. ¡No te pierdas este tiempo de avivamiento y comunión!
            </p>
            <ul className="mt-6 space-y-2 text-ink/70">
              <li>• Adoración en vivo</li>
              <li>• Ministerio para toda la familia</li>
              <li>• Palabra profética y ministración</li>
            </ul>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <a
                href={event.maps}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary uppercase tracking-[0.14em]"
              >
                Cómo llegar
              </a>
              <Link to="/events" className="btn-ghost uppercase tracking-[0.14em]">
                Todos los eventos
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default EventDetailsPage;
