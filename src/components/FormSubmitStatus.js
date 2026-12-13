import React, { useEffect, useRef } from 'react';

const FormSubmitStatus = ({ status, message }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!status || !ref.current) return;
    const node = ref.current;
    const frame = window.requestAnimationFrame(() => {
      node.focus({ preventScroll: true });
      const rect = node.getBoundingClientRect();
      if (rect.top < 8 || rect.bottom > window.innerHeight - 8) {
        node.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [status, message]);

  if (!status) return null;

  const success = status === 'success';

  return (
    <div
      ref={ref}
      className={`form-submit-status ${success ? 'is-success' : 'is-error'}`}
      role={success ? 'status' : 'alert'}
      aria-live={success ? 'polite' : 'assertive'}
      aria-atomic="true"
      tabIndex={-1}
    >
      {success ? (
        <>
          <span className="form-submit-check" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" fill="#1F7A4D" />
              <path d="M7.5 12.2 10.4 15l6.1-6.4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div>
            <p className="form-submit-title">¡Mensaje enviado correctamente!</p>
            <p className="form-submit-copy">
              &quot;Gracias por comunicarte con nosotros. Nos pondremos en contacto contigo lo antes posible.&quot;
            </p>
          </div>
        </>
      ) : (
        <p className="form-submit-copy">{message}</p>
      )}
    </div>
  );
};

export const SubmitButtonLabel = ({ submitting, idleLabel }) =>
  submitting ? (
    <span className="form-submit-loading">
      <span className="form-submit-spinner" aria-hidden="true" />
      Enviando mensaje...
    </span>
  ) : (
    idleLabel
  );

export default FormSubmitStatus;
