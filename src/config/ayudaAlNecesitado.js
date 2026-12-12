/**
 * Contenido configurable de Ayuda al Necesitado.
 *
 * Edita este archivo para actualizar fotografías, videos, impacto y donaciones.
 * Deja los arreglos vacíos hasta tener información verificada.
 * No publiques países, cifras, cuentas ni enlaces de pago que no hayan sido confirmados.
 *
 * Fotografías: usa archivos comprimidos (idealmente WebP o JPEG, lado largo
 * cercano a 1600 px para el héroe y 1200 px para el resto). Colócalos en
 * public/ y referencia la ruta pública, por ejemplo "/ayuda/hero.jpg".
 *
 * Videos de YouTube:
 *   { id, type: 'youtube', youtubeId: 'ID' o youtubeUrl, title?, description?, country?, poster? }
 * Videos locales (colócalos en public/videos/ayuda/):
 *   { id, type: 'file', src: '/videos/ayuda/ejemplo.mp4', poster?, title?, description?, country? }
 */

const AYUDA_AL_NECESITADO = {
  hero: {
    image: '',
    imageAlt: '',
    imageSrcSet: '',
    placeholderLabel: 'Espacio reservado para fotografía auténtica del ministerio',
  },
  mission: {
    serveImage: '',
    serveImageAlt: '',
    serveImageSrcSet: '',
    servePlaceholder: 'Espacio reservado para fotografía de servicio',
    gospelImage: '',
    gospelImageAlt: '',
    gospelImageSrcSet: '',
    gospelPlaceholder: 'Espacio reservado para fotografía de la misión',
  },
  videos: [],
  impact: {
    photographs: [
      // { src: '/ayuda/ejemplo.jpg', alt: '', caption: '', srcSet: '' },
    ],
    countries: [
      // 'Nombre del país verificado',
    ],
    updates: [
      // { date: '2026-01-01', title: '', body: '' },
    ],
    stories: [
      // { title: '', body: '', image: '', imageAlt: '', imageSrcSet: '' },
    ],
  },
  donations: {
    /**
     * Métodos confirmados para Ayuda al Necesitado.
     * Ejemplo:
     * {
     *   id: 'metodo',
     *   name: 'Nombre del método',
     *   instructions: 'Cómo designar la contribución.',
     *   link: 'https://...',
     *   linkLabel: 'Continuar',
     *   details: [{ label: 'Dato', value: 'Valor confirmado' }],
     * }
     */
    methods: [],
    designationInstructions: '',
    useOfFunds: '',
    contactEmail: '',
    contactNote: '',
    pendingTitle: 'Los datos de donación estarán disponibles pronto',
    pendingMessage:
      'Todavía no se han publicado cuentas ni enlaces de pago específicos para Ayuda al Necesitado. Mientras se confirman, puedes escribir a la iglesia o visitarnos para preguntar cómo participar.',
  },
};

export default AYUDA_AL_NECESITADO;
