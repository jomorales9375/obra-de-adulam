import { CHURCH } from './church';

/** Canonical production site origin (no trailing slash). */
export const SITE_URL = 'https://obradeadulam.org';

export const SITE = {
  url: SITE_URL,
  name: CHURCH.name,
  tagline: CHURCH.tagline,
  locale: 'es_ES',
  language: 'es',
  defaultTitle: `${CHURCH.name} - ${CHURCH.tagline}`,
  defaultDescription: `${CHURCH.name}. Iglesia en Richmond, CA. ${CHURCH.serviceLabel}. Oración, adoración y comunidad cristiana.`,
  socialImagePath: '/community.jpg',
  logoPath: '/Adulam%20Logo.jpg',
  twitterHandle: '',
};

export const absoluteUrl = (path = '/') => {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
};

export const socialImageUrl = absoluteUrl(SITE.socialImagePath);
export const logoUrl = absoluteUrl(SITE.logoPath);
