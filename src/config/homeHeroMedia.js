import pastorSpeaking from '../assets/home-hero/pastor-speaking.jpg';
import manWorship from '../assets/home-hero/man-worship.jpg';
import womanSinging from '../assets/home-hero/woman-singing.jpg';
import prayerMinistry from '../assets/home-hero/prayer-ministry.jpg';
import womanWorship from '../assets/home-hero/woman-worship.jpg';

const HOME_HERO_MEDIA = {
  leftColumn: [
    {
      id: 'pastor-speaking',
      src: pastorSpeaking,
      alt: 'Pastor predicando en Obra de Adulam',
      frameClass: 'aspect-[1.24/1] sm:aspect-[1.34/1]',
      objectClass: 'object-[55%_35%]',
      priority: 'high',
    },
    {
      id: 'woman-singing',
      src: womanSinging,
      alt: 'Mujer adorando y ministrando con micrófono',
      frameClass: 'aspect-[3/4] sm:aspect-[0.92/1]',
      objectClass: 'object-[52%_38%]',
      priority: 'high',
    },
    {
      id: 'woman-worship',
      src: womanWorship,
      alt: 'Mujer levantando sus manos en adoración durante el servicio',
      frameClass: 'aspect-[3/4] sm:aspect-[1.02/1]',
      objectClass: 'object-[42%_30%]',
      priority: 'low',
    },
  ],
  rightColumn: [
    {
      id: 'prayer-ministry',
      src: prayerMinistry,
      alt: 'Momento de oración y ministración en la congregación',
      frameClass: 'aspect-[3/4] sm:aspect-[0.74/1]',
      objectClass: 'object-[58%_28%]',
      priority: 'high',
      focal: true,
    },
    {
      id: 'man-worship',
      src: manWorship,
      alt: 'Hombre adorando con su mano levantada durante el servicio',
      frameClass: 'aspect-[3/4] sm:aspect-[1.02/1]',
      objectClass: 'object-[55%_30%]',
      priority: 'low',
    },
  ],
};

export default HOME_HERO_MEDIA;
