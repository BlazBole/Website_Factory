import type { SiteListItem } from '@website-factory/contracts';
import { demoSiteCss, demoSiteJavaScript } from './demo-site-assets';

export type StaticExportOptions = {
  production: boolean;
  canonicalUrl?: string | null;
  exportedAt?: string;
  renderedHtml: string;
};

export type StaticExportFile = {
  path: string;
  content: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function escapeAttribute(value: string): string {
  return escapeHtml(value).replaceAll('`', '&#096;');
}

function normalizeCanonicalUrl(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    url.hash = '';
    url.search = '';
    url.pathname = url.pathname.replace(/\/+$/, '') || '/';
    return url.toString();
  } catch {
    return null;
  }
}

function renderHtml(
  data: SiteListItem,
  options: StaticExportOptions & { canonicalUrl: string | null; exportedAt: string },
): string {
  if (!data.site.content) throw new Error('Stran nima generirane vsebine.');
  const content = data.site.content;
  const appMarkup = options.renderedHtml;
  const canonical = options.canonicalUrl
    ? `<link rel="canonical" href="${escapeAttribute(options.canonicalUrl)}">`
    : '';
  const robots = options.production
    ? '<meta name="robots" content="index,follow,max-image-preview:large">'
    : '<meta name="robots" content="noindex,nofollow,noimageindex">';
  const ogUrl = options.canonicalUrl
    ? `<meta property="og:url" content="${escapeAttribute(options.canonicalUrl)}">`
    : '';

  return `<!doctype html>
<html lang="sl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${robots}
  <meta name="description" content="${escapeAttribute(content.seo.description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeAttribute(content.seo.title)}">
  <meta property="og:description" content="${escapeAttribute(content.seo.description)}">
  ${ogUrl}
  ${canonical}
  <meta name="generator" content="Website Factory">
  <meta name="theme-color" content="#111827">
  <title>${escapeHtml(content.seo.title)}</title>
  <link rel="icon" href="./assets/favicon.svg" type="image/svg+xml">
  <link rel="manifest" href="./site.webmanifest">
  <link rel="stylesheet" href="./assets/styles.css">
  <script src="./assets/site.js" defer></script>
</head>
<body>
  ${appMarkup}
</body>
</html>
`;
}

export function renderCss(): string {
  return `html { scroll-behavior: smooth; }\nbody { margin: 0; background: #f5f7fb; }\n${demoSiteCss.trim()}\n`;
}

function renderHtaccess(): string {
  return `Options -Indexes
DirectoryIndex index.html

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/css application/javascript application/json image/svg+xml
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/css "access plus 7 days"
  ExpiresByType application/javascript "access plus 7 days"
  ExpiresByType image/svg+xml "access plus 30 days"
</IfModule>
`;
}

function renderSitemap(canonicalUrl: string): string {
  const lastModified = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${escapeHtml(canonicalUrl)}</loc><lastmod>${lastModified}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority></url>
</urlset>
`;
}

function renderFavicon(name: string, theme: SiteListItem['site']['theme']): string {
  const initial = escapeHtml(name.slice(0, 1).toUpperCase());
  const palette = theme === 'warm'
    ? ['#b25f42', '#743923']
    : theme === 'emerald'
      ? ['#18795d', '#0b4f3b']
      : ['#315ee7', '#17389b'];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="${escapeAttribute(name)}">
  <defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${palette[0]}"/><stop offset="1" stop-color="${palette[1]}"/></linearGradient></defs>
  <rect width="64" height="64" rx="18" fill="url(#g)"/>
  <text x="32" y="43" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="800" fill="#fff">${initial}</text>
</svg>\n`;
}

function renderDeployInstructions(data: SiteListItem, canonicalUrl: string | null): string {
  const name = data.company.displayName ?? data.company.legalName;
  return `WEBSITE FACTORY – STATIC PRODUCTION EXPORT
=============================================

Podjetje: ${name}
Domena: ${canonicalUrl ?? 'ni bila podana'}

NAMESTITEV
1. Razširite ZIP.
2. Vsebino te mape naložite v public_html oziroma document root domene.
3. DNS domene usmerite na hosting in vključite HTTPS.
4. Preverite telefon, e-pošto, vse povezave, mobilni prikaz in SEO podatke.
5. Kontaktni del tega statičnega paketa uporablja neposredne kontaktne povezave.
   Za pravi obrazec ali rezervacije uporabite WordPress theme export s Forminatorjem
   oziroma povežite lasten varen backend za obrazce.

Datoteke ne potrebujejo Node.js, Next.js, Dockerja ali PostgreSQL-a.
`;
}

export function buildStaticExport(data: SiteListItem, options: StaticExportOptions): StaticExportFile[] {
  if (!data.site.content) throw new Error('Stran nima generirane vsebine.');
  if (!options.renderedHtml.trim()) throw new Error('Renderirana demo stran je prazna.');

  const exportedAt = options.exportedAt ?? new Date().toISOString();
  const canonicalUrl = normalizeCanonicalUrl(options.canonicalUrl);
  const name = data.company.displayName ?? data.company.legalName;
  const files: StaticExportFile[] = [
    { path: 'index.html', content: renderHtml(data, { ...options, canonicalUrl, exportedAt }) },
    { path: 'assets/styles.css', content: renderCss() },
    { path: 'assets/site.js', content: demoSiteJavaScript },
    { path: 'assets/favicon.svg', content: renderFavicon(name, data.site.theme) },
    {
      path: 'site.webmanifest',
      content: `${JSON.stringify({ name, short_name: name.slice(0, 32), start_url: './', display: 'standalone', background_color: '#f5f7fb', theme_color: '#111827' }, null, 2)}\n`,
    },
    {
      path: 'site.json',
      content: `${JSON.stringify({ exportedAt, production: options.production, canonicalUrl, company: data.company, site: data.site }, null, 2)}\n`,
    },
    { path: 'robots.txt', content: options.production ? 'User-agent: *\nAllow: /\n' : 'User-agent: *\nDisallow: /\n' },
    { path: '.htaccess', content: renderHtaccess() },
    { path: 'DEPLOY.txt', content: renderDeployInstructions(data, canonicalUrl) },
  ];

  if (options.production && canonicalUrl) {
    files.push({ path: 'sitemap.xml', content: renderSitemap(canonicalUrl) });
  }
  return files;
}
