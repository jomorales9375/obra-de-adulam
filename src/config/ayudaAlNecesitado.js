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
 * Las fotografías actuales son de archivo e ilustrativas. No documentan
 * actividades del ministerio. Sustitúyelas por fotografías propias cuando existan.
 * Créditos: /ayuda/CREDITS.txt
 *
 * Videos de YouTube:
 *   { id, type: 'youtube', youtubeId: 'ID' o youtubeUrl, title?, description?, country?, poster? }
 * Videos locales (colócalos en public/videos/ayuda/):
 *   { id, type: 'file', src: '/videos/ayuda/ejemplo.mp4', poster?, title?, description?, country? }
 *
 * Los testimonios en video también se cargan desde la lista de YouTube
 * configurada en el servidor con YOUTUBE_TESTIMONIALS_PLAYLIST_ID.
 */

const photo = (name, alt, note) => ({
  src: `/ayuda/${name}-1600.jpg`,
  srcSet: `/ayuda/${name}-900.jpg 900w, /ayuda/${name}-1600.jpg 1600w`,
  webpSrcSet: `/ayuda/${name}-900.webp 900w, /ayuda/${name}-1600.webp 1600w`,
  alt,
  note,
});

const illustrativeNote = 'Fotografía ilustrativa de archivo. No documenta una actividad del ministerio.';

const AYUDA_AL_NECESITADO = {
  hero: {
    image: '/ayuda/hero-1600.jpg',
    imageAlt: 'Una persona adulta sostiene a una niña que sonríe, en una escena de cuidado y cercanía.',
    imageSrcSet: '/ayuda/hero-900.jpg 900w, /ayuda/hero-1600.jpg 1600w',
    imageWebpSrcSet: '/ayuda/hero-900.webp 900w, /ayuda/hero-1600.webp 1600w',
    imageNote: illustrativeNote,
    placeholderLabel: 'Espacio reservado para fotografía auténtica del ministerio',
  },
  mission: {
    serveImage: '/ayuda/serve-1600.jpg',
    serveImageAlt: 'Personas voluntarias preparan y organizan alimentos para compartir.',
    serveImageSrcSet: '/ayuda/serve-900.jpg 900w, /ayuda/serve-1600.jpg 1600w',
    serveImageWebpSrcSet: '/ayuda/serve-900.webp 900w, /ayuda/serve-1600.webp 1600w',
    serveImageNote: illustrativeNote,
    servePlaceholder: 'Espacio reservado para fotografía de servicio',
    gospelImage: '/ayuda/gospel-1600.jpg',
    gospelImageAlt: 'Una Biblia abierta bajo una luz cálida.',
    gospelImageSrcSet: '/ayuda/gospel-900.jpg 900w, /ayuda/gospel-1600.jpg 1600w',
    gospelImageWebpSrcSet: '/ayuda/gospel-900.webp 900w, /ayuda/gospel-1600.webp 1600w',
    gospelImageNote: illustrativeNote,
    gospelPlaceholder: 'Espacio reservado para fotografía de la misión',
  },
  gallery: [
    photo('supplies', 'Cajas y alimentos preparados para ser compartidos.', illustrativeNote),
    photo('market', 'Frutas y verduras frescas dispuestas en un mercado.', illustrativeNote),
    photo('prayer', 'Manos unidas en un gesto de oración.', illustrativeNote),
    photo('generosity', 'Una mano ofrece una moneda a otra mano abierta.', illustrativeNote),
    photo('bread', 'Pan recién horneado, como imagen de alimento compartido.', illustrativeNote),
  ],
  videos: [],
  impact: {
    /**
     * Países alcanzados hasta hoy. Para sumar otro, agrega un objeto
     * { code, name }. Los códigos con bandera dibujada incluyen SLV, HND y NIC.
     * Un país nuevo aparece en la lista aunque todavía no tenga bandera propia.
     */
    reachedLabel: 'Países que hemos alcanzado hasta hoy',
    reachedCountries: [
      { code: 'SLV', name: 'El Salvador' },
      { code: 'HND', name: 'Honduras' },
      { code: 'NIC', name: 'Nicaragua' },
    ],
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
