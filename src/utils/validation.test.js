import { sanitizeInput, buildContactEmailData } from './validation';

test('keeps spaces while typing and preserves Spanish text', () => {
  expect(sanitizeInput('Consulta de visita')).toBe('Consulta de visita');
  expect(sanitizeInput('Consulta ')).toBe('Consulta ');
  expect(sanitizeInput('Oración, ¿sí?')).toBe('Oración, ¿sí?');
});

test('builds the contact payload without joining subject or message words', () => {
  const payload = buildContactEmailData({
    name: 'María José',
    email: 'ana@example.com',
    subject: 'Consulta de visita',
    message: 'Hola, quiero visitar el domingo.',
  });
  expect(payload.subject).toBe('Consulta de visita');
  expect(payload.message).toBe('Hola, quiero visitar el domingo.');
  expect(payload.from_name).toBe('María José');
});
