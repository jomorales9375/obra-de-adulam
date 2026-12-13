const BASE_URL = 'https://obradeadulam.org';
const TODAY = new Date().toISOString().split('T')[0];

export const ROUTES = [
  { path: '/', priority: '1.0', changefreq: 'weekly', lastmod: TODAY },
  { path: '/about', priority: '0.8', changefreq: 'monthly', lastmod: TODAY },
  { path: '/prayer', priority: '0.9', changefreq: 'monthly', lastmod: TODAY },
  { path: '/visit', priority: '0.9', changefreq: 'monthly', lastmod: TODAY },
  { path: '/donate', priority: '0.8', changefreq: 'monthly', lastmod: TODAY },
  { path: '/ayuda-al-necesitado', priority: '0.8', changefreq: 'monthly', lastmod: TODAY },
  { path: '/tienda', priority: '0.7', changefreq: 'weekly', lastmod: TODAY },
  { path: '/events', priority: '0.8', changefreq: 'weekly', lastmod: TODAY },
  {
    path: '/events/visita-apostolica-2025',
    priority: '0.5',
    changefreq: 'yearly',
    lastmod: TODAY,
  },
];

export const generateSitemapXML = () => {
  const xmlHeader = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">`;

  const xmlFooter = '</urlset>';

  const urlEntries = ROUTES.map(
    (route) => `  <url>
    <loc>${BASE_URL}${route.path}</loc>
    <lastmod>${route.lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
  ).join('\n');

  return `${xmlHeader}\n\n${urlEntries}\n\n${xmlFooter}`;
};

export const generateRobotsTxt = () => `User-agent: *
Allow: /

Sitemap: ${BASE_URL}/sitemap.xml

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: DuckDuckBot
Allow: /

Disallow: /api/
Disallow: /.netlify/
`;

export const updateLastModified = (path, date = new Date().toISOString().split('T')[0]) => {
  const route = ROUTES.find((r) => r.path === path);
  if (route) route.lastmod = date;
};

export const getAllRoutes = () => ROUTES;
