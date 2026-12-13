#!/usr/bin/env node
/**
 * Regenerates public/sitemap.xml and public/robots.txt without ESM interop.
 */
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://obradeadulam.org';
const TODAY = new Date().toISOString().split('T')[0];

const ROUTES = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/about', priority: '0.8', changefreq: 'monthly' },
  { path: '/prayer', priority: '0.9', changefreq: 'monthly' },
  { path: '/visit', priority: '0.9', changefreq: 'monthly' },
  { path: '/donate', priority: '0.8', changefreq: 'monthly' },
  { path: '/ayuda-al-necesitado', priority: '0.8', changefreq: 'monthly' },
  { path: '/tienda', priority: '0.7', changefreq: 'weekly' },
  { path: '/events', priority: '0.8', changefreq: 'weekly' },
  { path: '/events/visita-apostolica-2025', priority: '0.5', changefreq: 'yearly' },
];

function generateSitemapXML() {
  const entries = ROUTES.map(
    (route) => `  <url>
    <loc>${BASE_URL}${route.path}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">

${entries}

</urlset>
`;
}

function generateRobotsTxt() {
  return `User-agent: *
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
}

const publicDir = path.join(__dirname, '..', 'public');
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), generateSitemapXML());
fs.writeFileSync(path.join(publicDir, 'robots.txt'), generateRobotsTxt());
console.log('Sitemap and robots.txt updated:', TODAY);
