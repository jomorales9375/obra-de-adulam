import React from 'react';
import Reveal from './Reveal';

const PageHero = ({
  eyebrow,
  title,
  description,
  image = '/community.jpg',
  align = 'left',
}) => {
  return (
    <section className="page-hero grain">
      <div className="absolute inset-0">
        <img
          src={image}
          alt=""
          className="h-full w-full object-cover opacity-40"
          loading="eager"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/75 to-ink" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(11,79,156,0.28),transparent_55%)]" />
      </div>

      <div className={`container-site relative z-10 ${align === 'center' ? 'text-center' : ''}`}>
        <Reveal className={align === 'center' ? 'mx-auto max-w-4xl' : 'max-w-4xl'}>
          {eyebrow && <p className="eyebrow mb-5 text-brass-soft">{eyebrow}</p>}
          <h1 className="font-display text-display-lg font-medium text-white">
            {title}
          </h1>
          {description && (
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75">
              {description}
            </p>
          )}
        </Reveal>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-paper" />
    </section>
  );
};

export default PageHero;
