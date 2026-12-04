import React, { useMemo, useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from './PageHero';
import Reveal from './Reveal';
import Seo from './Seo';
import { CHURCH } from '../config/church';
import { useComponentPerformance } from '../hooks/usePerformance';

const AboutPage = () => {
  useComponentPerformance('AboutPage');

  const beliefs = useMemo(
    () => [
      {
        title: 'Dones Ministeriales',
        content:
          'Creemos en la existencia de los regalos del hijo de Dios para su pueblo, denominados como dones ministeriales, que están funcionando hasta que todos lleguemos a la unidad de la fe y del conocimiento pleno del hijo de Dios — a la condición de un hombre maduro, a la medida de la estatura de la plenitud de Cristo. Estos dones son gracias depositadas en vasos humanos que se denominan de la siguiente manera: Apóstoles, Profetas, Evangelistas, Pastores y Maestros.',
      },
      {
        title: 'Cinco Ministerios Primarios',
        content:
          'Creemos que estos cinco ministerios primarios están en función en la actualidad y son constituidos por Dios, y no por designación humana. Estos ejercen la función de coberturas ministeriales sobre el cuerpo de Cristo.',
      },
      {
        title: 'Cobertura Apostólica',
        content:
          'Creemos que no debe haber oveja sin pastor y pastor sin cobertura apostólica. Creemos que la cobertura de los ministerios auténticos del Señor ministran bendición, protección y orden dentro del cuerpo de Cristo que es su iglesia (Is. 4:5 y 6).',
      },
      {
        title: 'Salvos del Reino vs Iglesia del Señor',
        content:
          'Establecemos la diferencia entre los salvos del Reino y la Iglesia del Señor, determinando que los aspectos de cobertura ministerial no influirán en la salvación eterna del creyente, pero sí en su función en el cuerpo de Cristo, si es parte del mismo.',
      },
      {
        title: 'Señal de Autoridad',
        content:
          'Creemos que la mujer cristiana debe tener señal de autoridad sobre su cabeza en el momento de la oración y ejecución de los dones del Espíritu (I Co. 11:5 y 6). Esta cubierta creemos que es la imposición de un velo, por causa de los ángeles (verso 10). Este velo difiere del velo natural que es el cabello, por la razón de que debe ser usado solamente para orar o profetizar.',
      },
    ],
    []
  );

  const [openAccordion, setOpenAccordion] = useState(0);

  const toggleAccordion = useCallback((index) => {
    setOpenAccordion((prev) => (prev === index ? -1 : index));
  }, []);

  return (
    <div className="bg-paper">
      <Seo
        title="Acerca de nosotros — Creencias y misión"
        description="Conoce más sobre Obra de Adulam, nuestras creencias fundamentales, misión y visión. Descubre nuestra historia y valores como iglesia cristiana en Richmond, CA."
        path="/about"
        image="/teaching.jpg"
      />

      <PageHero
        eyebrow="Quiénes somos"
        title="Una comunidad marcada por la fe, la enseñanza y el llamado."
        description="Bienvenido a Obra de Adulam. Existimos para ayudar a las personas a crecer en la fe, conectarse con otros y servir con propósito."
        image="/teaching.jpg"
      />

      <section className="container-site grid gap-12 py-20 md:grid-cols-12 md:gap-16 md:py-28">
        <Reveal className="md:col-span-5">
          <div className="media-zoom relative aspect-[3/4] overflow-hidden bg-sand-soft">
            <img
              src="/teaching.jpg"
              alt="Enseñanza en Obra de Adulam"
              className="h-full w-full object-cover object-center"
              loading="lazy"
            />
          </div>
        </Reveal>
        <Reveal className="flex flex-col justify-center md:col-span-7" delay={2}>
          <p className="eyebrow">Nuestra misión</p>
          <h2 className="display mt-4 text-display-md">
            Glorificar a Dios haciendo discípulos.
          </h2>
          <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink/70">
            <p>
              Somos una comunidad comprometida a ayudar a las personas a crecer en la fe,
              conectarse con otros y servir con un propósito.
            </p>
            <p>
              Creemos en crear un lugar donde todos se sientan bienvenidos, donde se animen
              las preguntas, y donde la fe crezca a través de la comunidad, el servicio y
              la adoración.
            </p>
          </div>
          <Link to="/visit" className="btn-primary mt-10 w-fit uppercase tracking-[0.14em]">
            Planifica Tu Visita
          </Link>
        </Reveal>
      </section>

      <section className="bg-sand-soft py-20 md:py-28">
        <div className="container-site max-w-4xl">
          <Reveal className="text-center">
            <p className="eyebrow">Fundamentos</p>
            <h2 className="display mt-4 text-display-md">
              Nuestras creencias fundamentales
            </h2>
          </Reveal>

          <div className="mt-12 space-y-3">
            {beliefs.map((belief, index) => (
              <Reveal key={belief.title} delay={Math.min(index + 1, 4)}>
                <div className="border border-ink/10 bg-white">
                  <button
                    type="button"
                    onClick={() => toggleAccordion(index)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition hover:bg-sand-soft/60"
                    aria-expanded={openAccordion === index}
                  >
                    <span className="font-display text-xl text-ink md:text-2xl">
                      {belief.title}
                    </span>
                    <span
                      className={`text-2xl text-ocean transition-transform duration-500 ${
                        openAccordion === index ? 'rotate-45' : ''
                      }`}
                      aria-hidden
                    >
                      +
                    </span>
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-500 ease-cinematic ${
                      openAccordion === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <p className="px-6 pb-6 text-ink/70 leading-relaxed">{belief.content}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-site py-20 text-center md:py-28">
        <Reveal>
          <h2 className="display text-display-md">¿Listo para conocernos en persona?</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-ink/65">
            Te esperamos este domingo a las {CHURCH.serviceTime} en Richmond.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            <Link to="/visit" className="btn-primary uppercase tracking-[0.14em]">
              Visítanos
            </Link>
            <Link to="/prayer" className="btn-ghost uppercase tracking-[0.14em]">
              Pedir oración
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
};

export default React.memo(AboutPage);
