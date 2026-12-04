import React from 'react';
import { Link } from 'react-router-dom';
import Reveal from './Reveal';
import Seo from './Seo';

const NotFoundPage = () => {
  return (
    <div className="relative min-h-[80vh] overflow-hidden bg-ink text-white">
      <Seo
        title="Página no encontrada"
        description="La página que buscas no existe. Regresa al inicio de Obra de Adulam."
        path="/404"
        noindex
      />

      <div className="absolute inset-0">
        <img
          src="/community.jpg"
          alt=""
          className="h-full w-full object-cover opacity-30"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/80 to-ink" />
      </div>

      <div className="container-site relative z-10 flex min-h-[80vh] flex-col items-center justify-center py-32 text-center">
        <Reveal>
          <p className="font-display text-8xl text-white/15 md:text-9xl">404</p>
          <h1 className="display mt-2 text-display-md text-white">Página no encontrada</h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-white/70">
            Lo sentimos, la página que buscas no existe o ha sido movida.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            <Link to="/" className="btn-light uppercase tracking-[0.14em]">
              Volver al inicio
            </Link>
            <Link
              to="/visit"
              className="btn-secondary text-white uppercase tracking-[0.14em]"
            >
              Planifica tu visita
            </Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default NotFoundPage;
