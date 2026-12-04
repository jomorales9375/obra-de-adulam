import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import { SECURITY_CONFIG } from '../config/security';
import {
  sanitizeInput,
  validateEmail,
  validateName,
  checkRateLimit,
} from '../utils/validation';
import PageHero from './PageHero';
import Reveal from './Reveal';
import Seo from './Seo';
import { CHURCH } from '../config/church';

const VisitUsPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const validateForm = () => {
    const newErrors = {};

    if (!validateName(formData.name)) {
      newErrors.name = 'Por favor ingresa un nombre válido (2-50 caracteres)';
    }
    if (!formData.email || !validateEmail(formData.email)) {
      newErrors.email = 'Por favor ingresa un correo electrónico válido';
    }
    if (formData.subject && formData.subject.trim().length < 3) {
      newErrors.subject = 'El asunto debe tener al menos 3 caracteres';
    }
    if (!formData.message || formData.message.trim().length < 10) {
      newErrors.message = 'El mensaje debe tener al menos 10 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const sanitizedValue = name === 'message' ? value : sanitizeInput(value);

    setFormData((prev) => ({
      ...prev,
      [name]: sanitizedValue,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const userIdentifier = formData.email || 'anonymous';
    if (!checkRateLimit(userIdentifier, 5, 60000)) return;

    setIsSubmitting(true);

    try {
      if (
        SECURITY_CONFIG.EMAILJS.SERVICE_ID === 'YOUR_SERVICE_ID' ||
        SECURITY_CONFIG.EMAILJS.TEMPLATE_ID === 'YOUR_TEMPLATE_ID' ||
        SECURITY_CONFIG.EMAILJS.PUBLIC_KEY === 'YOUR_PUBLIC_KEY'
      ) {
        throw new Error(
          'EmailJS no está configurado. Por favor, configura las credenciales en el archivo .env'
        );
      }

      const emailData = {
        from_name: formData.name,
        from_email: formData.email,
        subject: formData.subject || 'Consulta desde el sitio web',
        message: formData.message,
      };

      await emailjs.send(
        SECURITY_CONFIG.EMAILJS.SERVICE_ID,
        SECURITY_CONFIG.EMAILJS.TEMPLATE_ID,
        emailData,
        SECURITY_CONFIG.EMAILJS.PUBLIC_KEY
      );

      setShowSuccessModal(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      setErrors({});
    } catch (error) {
      let userMessage = 'Error al enviar el mensaje. Por favor, intenta nuevamente.';

      if (error.message.includes('no está configurado')) {
        userMessage =
          'El formulario de contacto no está configurado. Por favor, contacta al administrador.';
      } else if (error.status === 400) {
        userMessage = 'Error en el formato del mensaje. Por favor, verifica la información.';
      } else if (error.status === 401) {
        userMessage = 'Error de autenticación. Por favor, contacta al administrador.';
      } else if (error.status === 404) {
        userMessage = 'Servicio no encontrado. Por favor, contacta al administrador.';
      }

      setErrorMessage(userMessage);
      setShowErrorModal(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-paper">
      <Seo
        title="Visítanos"
        description={`Visita Obra de Adulam en ${CHURCH.addressShort}. Servicios dominicales a las ${CHURCH.serviceTime}. Dirección, mapa y formulario de contacto.`}
        path="/visit"
        image="/service.jpg"
      />

      <PageHero
        eyebrow="Planifica tu visita"
        title="Te esperamos con los brazos abiertos."
        description="Únete a nosotros en Richmond para adoración, comunidad y crecimiento en la fe."
        image="/service.jpg"
      />

      <section className="container-site grid gap-10 py-20 lg:grid-cols-12 lg:gap-12 md:py-28">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">Ubicación</p>
          <h2 className="display mt-4 text-display-md">Nuestra casa en Richmond</h2>
          <div className="mt-10 space-y-8">
              <div className="border-t border-ink/10 pt-6">
              <p className="text-sm uppercase tracking-[0.18em] text-ocean">Dirección</p>
              <p className="mt-2 text-lg text-ink/75">
                {CHURCH.addressLines[0]}<br />
                {CHURCH.addressLines[1]}<br />
                {CHURCH.addressLines[2]}
              </p>
            </div>
            <div className="border-t border-ink/10 pt-6">
              <p className="text-sm uppercase tracking-[0.18em] text-ocean">Horario</p>
              <p className="mt-2 text-lg text-ink/75">{CHURCH.serviceLabel}</p>
            </div>
            <div className="border-t border-ink/10 pt-6">
              <p className="text-sm uppercase tracking-[0.18em] text-ocean">Contacto</p>
              <a
                href={`mailto:${CHURCH.email}`}
                className="mt-2 inline-block text-lg text-ink/75 link-underline"
              >
                {CHURCH.email}
              </a>
            </div>
            <div className="border-t border-ink/10 pt-6">
              <p className="text-sm uppercase tracking-[0.18em] text-ocean">Al llegar</p>
              <p className="mt-2 text-ink/70 leading-relaxed">
                Estacionamiento gratuito en el lugar y cuidado de niños durante el servicio.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal className="overflow-hidden border border-ink/10 bg-white lg:col-span-7" delay={2}>
          <iframe
            src={CHURCH.mapsEmbed}
            width="100%"
            height="100%"
            className="min-h-[22rem] w-full lg:min-h-[36rem]"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Obra de Adulam - Richmond Location"
          />
        </Reveal>
      </section>

      <section className="bg-sand-soft py-20 md:py-28">
        <div className="container-site max-w-3xl">
          <Reveal className="text-center">
            <p className="eyebrow">Contacto</p>
            <h2 className="display mt-4 text-display-md">¿Tienes preguntas?</h2>
            <p className="mx-auto mt-5 max-w-xl text-ink/65">
              Envíanos un mensaje y te responderemos lo antes posible.
            </p>
          </Reveal>

          <Reveal className="mt-12 border border-ink/10 bg-white p-6 md:p-10" delay={2}>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label htmlFor="name" className="form-label">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                    placeholder="Tu nombre completo"
                  />
                  {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="email" className="form-label">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={`input-field ${errors.email ? 'border-red-500' : ''}`}
                    placeholder="tu@email.com"
                  />
                  {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="form-label">
                  Asunto
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className={`input-field ${errors.subject ? 'border-red-500' : ''}`}
                  placeholder="¿En qué podemos ayudarte?"
                />
                {errors.subject && <p className="mt-1 text-sm text-red-600">{errors.subject}</p>}
              </div>

              <div>
                <label htmlFor="message" className="form-label">
                  Mensaje *
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows="5"
                  className={`input-field resize-y ${errors.message ? 'border-red-500' : ''}`}
                  placeholder="Escribe tu mensaje aquí..."
                />
                {errors.message && <p className="mt-1 text-sm text-red-600">{errors.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full uppercase tracking-[0.14em] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Enviando...' : 'Enviar Mensaje'}
              </button>
            </form>
          </Reveal>
        </div>
      </section>

      <section className="container-site py-20 text-center md:py-24">
        <Reveal>
          <h2 className="display text-display-md">¡Te esperamos este domingo!</h2>
          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            <Link to="/prayer" className="btn-primary uppercase tracking-[0.14em]">
              Petición de Oración
            </Link>
            <Link to="/donate" className="btn-ghost uppercase tracking-[0.14em]">
              Apoyar el Ministerio
            </Link>
          </div>
        </Reveal>
      </section>

      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md border border-ink/10 bg-white p-8 text-center">
            <h3 className="font-display text-3xl text-ink">¡Mensaje enviado!</h3>
            <p className="mt-4 text-ink/65">
              Tu mensaje ha sido enviado exitosamente. Te responderemos lo antes posible.
            </p>
            <button
              type="button"
              onClick={() => setShowSuccessModal(false)}
              className="btn-primary mt-8 w-full uppercase tracking-[0.12em]"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {showErrorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md border border-ink/10 bg-white p-8 text-center">
            <h3 className="font-display text-3xl text-ink">Error al enviar</h3>
            <p className="mt-4 text-ink/65">{errorMessage}</p>
            <button
              type="button"
              onClick={() => setShowErrorModal(false)}
              className="btn-primary mt-8 w-full uppercase tracking-[0.12em]"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VisitUsPage;
