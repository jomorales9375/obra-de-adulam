import React from 'react';
import { Helmet } from 'react-helmet';
import { CHURCH } from '../config/church';
import { SITE, absoluteUrl, logoUrl, socialImageUrl } from '../config/site';
import MEDIA_CONFIG from '../config/media';

/**
 * Local SEO / Church schema (JSON-LD). Invisible to visual design.
 */
const ChurchStructuredData = () => {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Church',
    '@id': `${SITE.url}/#church`,
    name: CHURCH.name,
    alternateName: CHURCH.tagline,
    url: SITE.url,
    logo: logoUrl,
    image: socialImageUrl,
    email: CHURCH.email,
    telephone: CHURCH.phoneZelle,
    description: SITE.defaultDescription,
    inLanguage: 'es',
    address: {
      '@type': 'PostalAddress',
      streetAddress: CHURCH.addressLines[0],
      addressLocality: 'Richmond',
      addressRegion: 'CA',
      postalCode: '94801',
      addressCountry: 'US',
    },
    geo: {
      '@type': 'GeoCoordinates',
      // Approximate coordinates for 255 16th St, Richmond, CA
      latitude: 37.9358,
      longitude: -122.3477,
    },
    hasMap: CHURCH.mapsLink,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Sunday',
        opens: '16:00',
        closes: '18:00',
      },
    ],
    sameAs: [
      MEDIA_CONFIG.youtube.channelUrl,
      'https://www.facebook.com/profile.php?id=100093414965081',
      'https://www.instagram.com/obradeadulam/',
    ],
    potentialAction: {
      '@type': 'JoinAction',
      target: absoluteUrl('/visit'),
      name: 'Planifica tu visita',
    },
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(data)}</script>
    </Helmet>
  );
};

export default ChurchStructuredData;
