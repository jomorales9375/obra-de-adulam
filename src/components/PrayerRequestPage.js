import React, { useRef, useState } from 'react';
import FormSubmitStatus, { SubmitButtonLabel } from './FormSubmitStatus';
import { Link } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import Seo from './Seo';
import { SECURITY_CONFIG } from '../config/security';
import {
  sanitizeInput,
  validateEmail,
  validatePhone,
  validateName,
  validatePrayerRequest,
  checkRateLimit,
} from '../utils/validation';
import PageHero from './PageHero';
import Reveal from './Reveal';

const PrayerRequestPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    requestType: '',
    prayerRequest: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const submittingRef = useRef(false);

  const validateForm = () => {
    const newErrors = {};

    if (!validateName(formData.name.trim())) {
      newErrors.name = 'Por favor ingresa un nombre válido (2-50 caracteres)';
    }
    if (!formData.email || !validateEmail(formData.email)) {
      newErrors.email = 'Por favor ingresa un correo electrónico válido';
    }
    if (formData.phone && !validatePhone(formData.phone)) {
      newErrors.phone = 'Por favor ingresa un número de teléfono válido';
    }
    if (!formData.requestType) {
      newErrors.requestType = 'Por favor selecciona un tipo de petición';
    }
    if (!validatePrayerRequest(formData.prayerRequest)) {
      newErrors.prayerRequest = 'La petición de oración debe tener entre 10 y 1000 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let sanitizedValue;
    if (name === 'prayerRequest') {
      sanitizedValue = value;
    } else {
      sanitizedValue = type === 'checkbox' ? checked : sanitizeInput(value);
    }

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
    if (submittingRef.current) return;
    if (!validateForm()) return;

    const userIdentifier = formData.email || 'anonymous';
    if (!checkRateLimit(userIdentifier, 5, 60000)) {
      setSubmitStatus('error');
      setErrorMessage('Has enviado varias peticiones seguidas. Espera un momento e inténtalo de nuevo.');
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitStatus('');
    setErrorMessage('');

    try {
      if (
        SECURITY_CONFIG.EMAILJS.SERVICE_ID === 'YOUR_SERVICE_ID' ||
        SECURITY_CONFIG.EMAILJS.TEMPLATE_ID === 'YOUR_TEMPLATE_ID' ||
        SECURITY_CONFIG.EMAILJS.PUBLIC_KEY === 'YOUR_PUBLIC_KEY'
      ) {
        throw new Error(
          'EmailJS credentials not configured. Please set up your .env file with proper EmailJS credentials.'
        );
      }

      const emailData = {
        name: sanitizeInput(formData.name, { trim: true }),
        email: sanitizeInput(formData.email, { trim: true }),
        phone: formData.phone || 'No proporcionado',
        requestType: formData.requestType,
        prayerRequest: formData.prayerRequest,
        time: new Date().toLocaleString('es-ES', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        user_name: sanitizeInput(formData.name, { trim: true }),
        user_email: sanitizeInput(formData.email, { trim: true }),
        user_phone: formData.phone || 'No proporcionado',
        message: formData.prayerRequest,
        subject: `Petición de Oración - ${formData.requestType}`,
        from_name: sanitizeInput(formData.name, { trim: true }),
        from_email: sanitizeInput(formData.email, { trim: true }),
      };

      const response = await emailjs.send(
        SECURITY_CONFIG.EMAILJS.SERVICE_ID,
        SECURITY_CONFIG.EMAILJS.TEMPLATE_ID,
        emailData,
        SECURITY_CONFIG.EMAILJS.PUBLIC_KEY
      );

      if (!response || (typeof response.status === 'number' && response.status >= 300)) {
        throw new Error('EmailJS no aceptó la petición');
      }

      setFormData({
        name: '',
        email: '',
        phone: '',
        requestType: '',
        prayerRequest: '',
      });
      setSubmitStatus('success');
    } catch (error) {
      let message = 'No pudimos enviar la petición. Revisa tu conexión e inténtalo de nuevo. Tus datos se conservaron.';

      if (error.message && error.message.includes('credentials not configured')) {
        message =
          'El formulario de oración no está configurado. Por favor, contacta al administrador. Tus datos se conservaron.';
      } else if (error.status === 400) {
        message = 'No se pudo enviar la petición por un error de formato. Revisa la información e inténtalo de nuevo.';
      } else if (error.status === 401) {
        message = 'No se pudo enviar la petición por un error de autenticación. Por favor, contacta al administrador.';
      } else if (error.status === 404) {
        message = 'El servicio de envío no está disponible. Por favor, contacta al administrador.';
      }

      setSubmitStatus('error');
      setErrorMessage(message);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-paper">
      <Seo
        title="Peticiones de oración"
        description="Envía tus peticiones de oración en línea de forma confidencial. Nuestro equipo de oración orará por ti durante la semana."
        path="/prayer"
        image="/teaching.jpg"
      />

      <PageHero
        eyebrow="Oración"
        title="Trae tu carga. Oramos contigo."
        description="Envía tu petición de forma confidencial. Nuestro equipo orará por ti durante la semana."
        image="/teaching.jpg"
      />

      <section className="container-site grid gap-12 py-20 lg:grid-cols-12 md:py-28">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">Cómo funciona</p>
          <h2 className="display mt-4 text-display-md">Un espacio seguro para pedir</h2>
          <div className="mt-8 space-y-6 text-ink/70 leading-relaxed">
            <p>
              Creemos en el poder de la oración. Cada petición es tratada con cuidado,
              respeto y confidencialidad.
            </p>
            <p>
              Ya sea por salud, familia, trabajo o crecimiento espiritual — estamos aquí
              para interceder contigo.
            </p>
          </div>
          <Link to="/visit" className="link-underline mt-8 inline-flex text-ocean">
            También puedes visitarnos en persona
          </Link>
        </Reveal>

        <Reveal className="border border-ink/10 bg-white p-6 md:p-10 lg:col-span-7" delay={2}>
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
              <label htmlFor="phone" className="form-label">
                Teléfono (opcional)
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={`input-field ${errors.phone ? 'border-red-500' : ''}`}
                placeholder="(123) 456-7890"
              />
              {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="requestType" className="form-label">
                Tipo de petición *
              </label>
              <select
                id="requestType"
                name="requestType"
                value={formData.requestType}
                onChange={handleChange}
                required
                className={`input-field ${errors.requestType ? 'border-red-500' : ''}`}
              >
                <option value="">Selecciona un tipo de petición</option>
                <option value="salud">Salud</option>
                <option value="familia">Familia</option>
                <option value="trabajo">Trabajo</option>
                <option value="finanzas">Finanzas</option>
                <option value="espiritual">Espiritual</option>
                <option value="otros">Otros</option>
              </select>
              {errors.requestType && (
                <p className="mt-1 text-sm text-red-600">{errors.requestType}</p>
              )}
            </div>

            <div>
              <label htmlFor="prayerRequest" className="form-label">
                Petición de oración *
              </label>
              <textarea
                id="prayerRequest"
                name="prayerRequest"
                value={formData.prayerRequest}
                onChange={handleChange}
                required
                rows="6"
                className={`input-field resize-y ${
                  errors.prayerRequest ? 'border-red-500' : ''
                }`}
                placeholder="Describe tu petición de oración aquí..."
              />
              {errors.prayerRequest && (
                <p className="mt-1 text-sm text-red-600">{errors.prayerRequest}</p>
              )}
            </div>

            <FormSubmitStatus status={submitStatus} message={errorMessage} />

            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="btn-primary w-full uppercase tracking-[0.14em] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <SubmitButtonLabel submitting={isSubmitting} idleLabel="Enviar petición" />
            </button>
          </form>
        </Reveal>
      </section>

    </div>
  );
};

export default PrayerRequestPage;
