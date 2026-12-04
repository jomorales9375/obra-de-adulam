import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from './PageHero';
import Reveal from './Reveal';
import Seo from './Seo';
import { CHURCH } from '../config/church';

const DonatePage = () => {
  const [showZelleModal, setShowZelleModal] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!showZelleModal) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setShowZelleModal(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showZelleModal]);

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(CHURCH.phoneZelle);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-paper">
      <Seo
        title="Donar — Apoya nuestra misión"
        description="Apoya la misión de Obra de Adulam con una donación. Instrucciones de Zelle, ofrenda presencial y más formas de dar."
        path="/donate"
        image="/Servicio.jpg"
      />

      <PageHero
        eyebrow="Generosidad"
        title="Apoya la misión. Multiplica el impacto."
        description="Tu ofrenda nos permite continuar predicando el evangelio, formando discípulos y sirviendo con amor."
        image="/Servicio.jpg"
      />

      <section className="container-site py-20 md:py-28">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Formas de dar</p>
          <h2 className="display mt-4 text-display-md">Elige lo que sea más sencillo para ti</h2>
          <p className="mt-5 text-lg text-ink/65">
            Todas las donaciones nos ayudan a continuar compartiendo el amor de Cristo.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <Reveal className="border border-ink/10 bg-white p-8 md:p-10">
            <p className="text-sm uppercase tracking-[0.2em] text-ocean">Digital</p>
            <h3 className="display mt-3 text-3xl">Donación por Zelle</h3>
            <p className="mt-4 text-ink/65 leading-relaxed">
              Transferencia directa sin comisiones a nuestra cuenta bancaria.
            </p>
            <ul className="mt-6 space-y-2 text-ink/70">
              <li>• Sin comisiones</li>
              <li>• Transferencia instantánea</li>
              <li>• Directo a nuestra cuenta</li>
            </ul>
            <button
              type="button"
              onClick={() => setShowZelleModal(true)}
              className="btn-primary mt-8 uppercase tracking-[0.14em]"
            >
              Ver instrucciones Zelle
            </button>
          </Reveal>

          <Reveal className="relative overflow-hidden bg-ink p-8 text-white md:p-10" delay={2}>
            <img
              src="/service.jpg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-25"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink/85 to-ocean/50" />
            <div className="relative z-10">
              <p className="text-sm uppercase tracking-[0.2em] text-brass-soft">En persona</p>
              <h3 className="mt-3 font-display text-3xl text-white">Donación presencial</h3>
              <p className="mt-4 text-white/70 leading-relaxed">
                Únete a nosotros en los servicios dominicales y participa en la ofrenda
                durante el culto.
              </p>
              <Link to="/visit" className="btn-light mt-8 inline-flex uppercase tracking-[0.14em]">
                Visítanos
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-sand-soft py-20 md:py-24">
        <div className="container-site text-center">
          <Reveal>
            <h2 className="display text-display-md">¿Tienes preguntas sobre las ofrendas?</h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-ink/65">
              Si quieres saber más sobre cómo se utilizan los fondos, estamos aquí para ayudarte.
            </p>
            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <Link to="/visit" className="btn-primary uppercase tracking-[0.14em]">
                Contáctanos
              </Link>
              <Link to="/prayer" className="btn-ghost uppercase tracking-[0.14em]">
                Enviar un mensaje
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {showZelleModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="zelle-modal-title"
          onClick={() => setShowZelleModal(false)}
        >
          <div
            className="w-full max-w-md border border-ink/10 bg-white p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="zelle-modal-title" className="font-display text-3xl text-ink">
              Donación por Zelle
            </h3>
            <p className="mt-3 text-ink/65">Para donar por Zelle, sigue estos pasos:</p>
            <div className="mt-6 space-y-3 border border-ink/10 bg-sand-soft p-5 text-left">
              <p>
                <span className="font-medium text-ocean">Teléfono:</span> {CHURCH.phoneZelle}
              </p>
              <p>
                <span className="font-medium text-ocean">Nombre:</span> Obra de Adulam Church
              </p>
            </div>
            <ol className="mt-6 space-y-2 text-left text-sm text-ink/70">
              <li>1. Abre la aplicación de tu banco</li>
              <li>2. Busca la opción “Zelle” o “Send Money”</li>
              <li>3. Ingresa el teléfono: {CHURCH.phoneZelle}</li>
              <li>4. Confirma el nombre: Obra de Adulam Church</li>
              <li>5. Ingresa el monto que deseas donar</li>
              <li>6. Completa la transferencia</li>
            </ol>
            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={copyPhone}
                className="btn-primary flex-1 !px-4 uppercase tracking-[0.1em]"
              >
                {copied ? 'Copiado' : 'Copiar teléfono'}
              </button>
              <button
                type="button"
                onClick={() => setShowZelleModal(false)}
                className="btn-ghost flex-1 !px-4 uppercase tracking-[0.1em]"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DonatePage;
