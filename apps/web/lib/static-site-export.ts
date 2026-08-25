import type { SiteListItem } from '@website-factory/contracts';

export type StaticExportOptions = {
  production: boolean;
  canonicalUrl?: string | null;
  exportedAt?: string;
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

export function buildStaticExport(data: SiteListItem, options: StaticExportOptions): StaticExportFile[] {
  if (!data.site.content) throw new Error('Stran nima generirane vsebine.');
  const exportedAt = options.exportedAt ?? new Date().toISOString();
  const canonicalUrl = normalizeCanonicalUrl(options.canonicalUrl);
  const files: StaticExportFile[] = [
    { path: 'index.html', content: renderHtml(data, { ...options, canonicalUrl, exportedAt }) },
    { path: 'assets/styles.css', content: renderCss() },
    { path: 'assets/site.js', content: renderJavaScript() },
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

function renderHtml(data: SiteListItem, options: StaticExportOptions & { canonicalUrl?: string | null }): string {
  const { company, site } = data;
  const content = site.content!;
  const name = company.displayName ?? company.legalName;
  const location = [company.addressLine1, [company.postalCode, company.city].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ');
  const phoneHref = company.phone ? `tel:${company.phone.replace(/[^+\d]/g, '')}` : null;
  const emailHref = company.email ? `mailto:${company.email}` : null;
  const primaryHref = emailHref ?? phoneHref ?? '#kontakt';
  const canonical = options.canonicalUrl
    ? `<link rel="canonical" href="${escapeAttribute(options.canonicalUrl)}">`
    : '';

  const services = content.services.map((service, index) => `
    <article class="demo-service-card">
      <span>${String(index + 1).padStart(2, '0')}</span>
      <h3>${escapeHtml(service.title)}</h3>
      <p>${escapeHtml(service.description)}</p>
    </article>`).join('');

  const benefits = content.benefits.map((benefit) => `
    <article>
      <h3>${escapeHtml(benefit.title)}</h3>
      <p>${escapeHtml(benefit.description)}</p>
    </article>`).join('');

  const paragraphs = content.about.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('');
  const faq = content.faq.map((item) => `
    <details>
      <summary>${escapeHtml(item.question)}</summary>
      <p>${escapeHtml(item.answer)}</p>
    </details>`).join('');

  const disclaimer = options.production ? '' : `
    <div class="demo-disclaimer">
      <strong>Konceptna demo stran</strong>
      <span>To ni uradna spletna stran podjetja. Vsebino in storitve mora podjetje pred uporabo potrditi.</span>
    </div>`;

  const contactLines = [
    company.phone && phoneHref ? `<a href="${escapeAttribute(phoneHref)}">${escapeHtml(company.phone)}</a>` : '',
    company.email && emailHref ? `<a href="${escapeAttribute(emailHref)}">${escapeHtml(company.email)}</a>` : '',
  ].filter(Boolean).join('');

  const ctaButtons = [
    emailHref ? `<a class="demo-button demo-button-light" href="${escapeAttribute(emailHref)}">${escapeHtml(content.cta.label)}</a>` : '',
    phoneHref ? `<a class="demo-button demo-button-outline-light" href="${escapeAttribute(phoneHref)}">Pokličite</a>` : '',
  ].filter(Boolean).join('');

  return `<!doctype html>
<html lang="sl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeAttribute(content.seo.description)}">
  ${options.production ? '' : '<meta name="robots" content="noindex,nofollow,noimageindex">'}
  ${canonical}
  <meta name="generator" content="Website Factory">
  <title>${escapeHtml(content.seo.title)}</title>
  <link rel="stylesheet" href="./assets/styles.css">
  <script src="./assets/site.js" defer></script>
</head>
<body>
  <div class="demo-site theme-${escapeAttribute(site.theme)}">
    ${disclaimer}
    <header class="demo-header">
      <a class="demo-logo" href="#vrh" aria-label="${escapeAttribute(name)} - začetek">
        <span>${escapeHtml(name.slice(0, 1).toUpperCase())}</span>
        ${escapeHtml(name)}
      </a>
      <nav aria-label="Glavna navigacija">
        <a href="#storitve">Storitve</a>
        <a href="#o-nas">O podjetju</a>
        <a href="#pogosta-vprasanja">Vprašanja</a>
        <a class="demo-nav-cta" href="#kontakt">Kontakt</a>
      </nav>
    </header>

    <main id="vrh">
      <section class="demo-hero">
        <div class="demo-hero-copy">
          <p class="demo-eyebrow">${escapeHtml(content.hero.eyebrow)}</p>
          <h1>${escapeHtml(content.hero.headline)}</h1>
          <p>${escapeHtml(content.hero.subheadline)}</p>
          <div class="demo-actions">
            <a class="demo-button demo-button-primary" href="${escapeAttribute(primaryHref)}">${escapeHtml(content.hero.primaryCtaLabel)}</a>
            <a class="demo-button demo-button-ghost" href="#storitve">Preglej storitve</a>
          </div>
        </div>
        <aside class="demo-hero-card">
          <span class="demo-card-kicker">Hiter stik</span>
          <h2>${escapeHtml(name)}</h2>
          <p>${escapeHtml(location || 'Slovenija')}</p>
          <div class="demo-contact-lines">${contactLines || '<span>Kontaktni podatki bodo dopolnjeni.</span>'}</div>
        </aside>
      </section>

      <section class="demo-section" id="storitve">
        <div class="demo-section-heading">
          <p class="demo-eyebrow">Kaj lahko uredimo</p>
          <h2>Pregled možnih storitev</h2>
          <p>Končni obseg se potrdi neposredno s podjetjem pred začetkom sodelovanja.</p>
        </div>
        <div class="demo-service-grid">${services}</div>
      </section>

      <section class="demo-band">
        <div class="demo-benefit-grid">${benefits}</div>
      </section>

      <section class="demo-section demo-about" id="o-nas">
        <div>
          <p class="demo-eyebrow">Predstavitev</p>
          <h2>${escapeHtml(content.about.title)}</h2>
        </div>
        <div class="demo-about-copy">${paragraphs}</div>
      </section>

      <section class="demo-section demo-faq" id="pogosta-vprasanja">
        <div class="demo-section-heading">
          <p class="demo-eyebrow">Pred povpraševanjem</p>
          <h2>Pogosta vprašanja</h2>
        </div>
        <div class="demo-faq-list">${faq}</div>
      </section>

      <section class="demo-cta" id="kontakt">
        <div>
          <p class="demo-eyebrow">Naslednji korak</p>
          <h2>${escapeHtml(content.cta.headline)}</h2>
          <p>${escapeHtml(content.cta.text)}</p>
        </div>
        <div class="demo-cta-actions">${ctaButtons || '<span>Kontaktni podatki še niso vneseni.</span>'}</div>
      </section>
    </main>

    <footer class="demo-footer">
      <div>
        <strong>${escapeHtml(name)}</strong>
        <span>${escapeHtml(location || 'Slovenija')}</span>
      </div>
      <p>${options.production ? `© <span data-current-year></span> ${escapeHtml(name)}` : 'Koncept pripravil Website Factory MVP · noindex demo'}</p>
    </footer>
  </div>
</body>
</html>
`;
}

export function renderCss(): string {
  return `* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; }
a { color: inherit; text-decoration: none; }
h1, h2, h3, p { margin-top: 0; }
h1, h2, h3 { line-height: 1.16; letter-spacing: -0.025em; }
button, input, select, textarea { font: inherit; }

.demo-site {
  --demo-bg: #f7f9fc;
  --demo-surface: #ffffff;
  --demo-text: #152033;
  --demo-muted: #647087;
  --demo-accent: #2156d9;
  --demo-accent-dark: #143d9f;
  --demo-accent-soft: #edf3ff;
  --demo-border: #dfe6ef;
  --demo-dark: #111a2c;
  min-height: 100vh;
  color: var(--demo-text);
  background: var(--demo-bg);
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
}

.demo-site.theme-warm {
  --demo-bg: #fbf8f4;
  --demo-text: #33251f;
  --demo-muted: #76675f;
  --demo-accent: #9b5237;
  --demo-accent-dark: #703520;
  --demo-accent-soft: #f5e9e2;
  --demo-border: #eadfd7;
  --demo-dark: #2f211d;
}

.demo-site.theme-emerald {
  --demo-bg: #f4f9f7;
  --demo-text: #142b25;
  --demo-muted: #5c746d;
  --demo-accent: #13795b;
  --demo-accent-dark: #0a5740;
  --demo-accent-soft: #e3f4ed;
  --demo-border: #d7e8e2;
  --demo-dark: #102721;
}

.demo-disclaimer {
  display: flex;
  min-height: 40px;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 8px 20px;
  color: #5c4510;
  background: #fff6cf;
  border-bottom: 1px solid #eadb93;
  font-size: 0.76rem;
  text-align: center;
}

.demo-disclaimer strong {
  white-space: nowrap;
}

.demo-header {
  display: flex;
  max-width: 1200px;
  min-height: 78px;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin: 0 auto;
  padding: 0 28px;
}

.demo-logo {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 11px;
  font-size: 0.91rem;
  font-weight: 790;
}

.demo-logo > span {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  flex: 0 0 auto;
  color: #ffffff;
  background: var(--demo-accent);
  border-radius: 11px;
}

.demo-header nav {
  display: flex;
  align-items: center;
  gap: 26px;
  color: var(--demo-muted);
  font-size: 0.83rem;
  font-weight: 660;
}

.demo-header nav a:hover {
  color: var(--demo-accent);
}

.demo-nav-cta {
  padding: 8px 13px;
  color: #ffffff !important;
  background: var(--demo-accent);
  border-radius: 999px;
}

.demo-hero {
  display: grid;
  max-width: 1200px;
  min-height: 610px;
  grid-template-columns: minmax(0, 1.45fr) minmax(300px, 0.7fr);
  align-items: center;
  gap: clamp(42px, 8vw, 110px);
  margin: 0 auto;
  padding: 82px 28px 108px;
}

.demo-hero-copy h1 {
  max-width: 820px;
  margin-bottom: 24px;
  font-size: clamp(3rem, 6.1vw, 6.4rem);
  line-height: 0.99;
  letter-spacing: -0.068em;
}

.demo-hero-copy > p:not(.demo-eyebrow) {
  max-width: 680px;
  margin-bottom: 30px;
  color: var(--demo-muted);
  font-size: clamp(1.03rem, 1.8vw, 1.22rem);
}

.demo-eyebrow {
  margin-bottom: 13px;
  color: var(--demo-accent);
  font-size: 0.72rem;
  font-weight: 850;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.demo-actions,
.demo-cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 11px;
}

.demo-button {
  display: inline-flex;
  min-height: 48px;
  align-items: center;
  justify-content: center;
  padding: 11px 19px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 0.86rem;
  font-weight: 770;
  transition: transform 140ms ease, background 140ms ease, border-color 140ms ease;
}

.demo-button:hover {
  transform: translateY(-2px);
}

.demo-button-primary {
  color: #ffffff;
  background: var(--demo-accent);
  box-shadow: 0 14px 32px color-mix(in srgb, var(--demo-accent) 25%, transparent);
}

.demo-button-primary:hover {
  background: var(--demo-accent-dark);
}

.demo-button-ghost {
  color: var(--demo-text);
  background: transparent;
  border-color: var(--demo-border);
}

.demo-hero-card {
  position: relative;
  overflow: hidden;
  padding: 36px;
  color: #ffffff;
  background:
    radial-gradient(circle at 100% 0%, color-mix(in srgb, var(--demo-accent) 75%, white), transparent 44%),
    var(--demo-dark);
  border-radius: 26px;
  box-shadow: 0 30px 80px rgba(20, 32, 52, 0.16);
}

.demo-hero-card::after {
  position: absolute;
  right: -48px;
  bottom: -56px;
  width: 180px;
  height: 180px;
  content: "";
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 999px;
}

.demo-card-kicker {
  display: block;
  margin-bottom: 42px;
  color: rgba(255, 255, 255, 0.62);
  font-size: 0.71rem;
  font-weight: 760;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}

.demo-hero-card h2 {
  max-width: 320px;
  margin-bottom: 12px;
  font-size: clamp(1.8rem, 3vw, 2.65rem);
}

.demo-hero-card > p {
  color: rgba(255, 255, 255, 0.68);
}

.demo-contact-lines {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 8px;
  margin-top: 30px;
  padding-top: 22px;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
}

.demo-contact-lines a,
.demo-contact-lines span {
  overflow-wrap: anywhere;
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 690;
}

.demo-section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 104px 28px;
}

.demo-section-heading {
  max-width: 680px;
  margin-bottom: 48px;
}

.demo-section-heading h2,
.demo-about h2 {
  margin-bottom: 16px;
  font-size: clamp(2.2rem, 4.5vw, 4.3rem);
  line-height: 1.03;
  letter-spacing: -0.055em;
}

.demo-section-heading > p:not(.demo-eyebrow) {
  color: var(--demo-muted);
}

.demo-service-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.demo-service-card {
  position: relative;
  min-height: 235px;
  padding: 30px;
  background: var(--demo-surface);
  border: 1px solid var(--demo-border);
  border-radius: 20px;
  box-shadow: 0 14px 38px rgba(25, 40, 68, 0.04);
}

.demo-service-card > span {
  display: block;
  margin-bottom: 52px;
  color: var(--demo-accent);
  font-size: 0.7rem;
  font-weight: 850;
  letter-spacing: 0.1em;
}

.demo-service-card h3 {
  margin-bottom: 10px;
  font-size: 1.3rem;
}

.demo-service-card p {
  max-width: 510px;
  margin-bottom: 0;
  color: var(--demo-muted);
  font-size: 0.9rem;
}

.demo-band {
  padding: 0 28px;
}

.demo-benefit-grid {
  display: grid;
  max-width: 1144px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1px;
  margin: 0 auto;
  overflow: hidden;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 24px;
  box-shadow: 0 26px 64px rgba(15, 28, 47, 0.13);
}

.demo-benefit-grid article {
  min-height: 245px;
  padding: 38px;
  background: var(--demo-dark);
}

.demo-benefit-grid h3 {
  margin-bottom: 14px;
  font-size: 1.3rem;
}

.demo-benefit-grid p {
  margin-bottom: 0;
  color: rgba(255, 255, 255, 0.66);
  font-size: 0.9rem;
}

.demo-about {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr);
  gap: clamp(50px, 10vw, 145px);
  align-items: start;
}

.demo-about-copy {
  padding-top: 30px;
}

.demo-about-copy p {
  color: var(--demo-muted);
  font-size: 1rem;
}

.demo-about-copy p + p {
  margin-top: 20px;
}

.demo-faq {
  padding-top: 70px;
}

.demo-faq-list {
  max-width: 880px;
}

.demo-faq-list details {
  border-top: 1px solid var(--demo-border);
}

.demo-faq-list details:last-child {
  border-bottom: 1px solid var(--demo-border);
}

.demo-faq-list summary {
  position: relative;
  padding: 22px 44px 22px 0;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 740;
  list-style: none;
}

.demo-faq-list summary::-webkit-details-marker {
  display: none;
}

.demo-faq-list summary::after {
  position: absolute;
  right: 8px;
  top: 50%;
  content: "+";
  color: var(--demo-accent);
  transform: translateY(-50%);
  font-size: 1.4rem;
  font-weight: 400;
}

.demo-faq-list details[open] summary::after {
  content: "−";
}

.demo-faq-list details p {
  max-width: 750px;
  margin: -4px 0 24px;
  color: var(--demo-muted);
  font-size: 0.92rem;
}

.demo-cta {
  display: flex;
  max-width: 1144px;
  min-height: 310px;
  align-items: center;
  justify-content: space-between;
  gap: 40px;
  margin: 40px auto 100px;
  padding: clamp(34px, 6vw, 72px);
  color: #ffffff;
  background:
    radial-gradient(circle at 100% 20%, color-mix(in srgb, var(--demo-accent) 65%, white), transparent 42%),
    var(--demo-accent-dark);
  border-radius: 28px;
}

.demo-cta > div:first-child {
  max-width: 670px;
}

.demo-cta .demo-eyebrow {
  color: rgba(255, 255, 255, 0.62);
}

.demo-cta h2 {
  margin-bottom: 14px;
  font-size: clamp(2.2rem, 4.5vw, 4.2rem);
}

.demo-cta p:not(.demo-eyebrow) {
  margin-bottom: 0;
  color: rgba(255, 255, 255, 0.72);
}

.demo-button-light {
  color: var(--demo-accent-dark);
  background: #ffffff;
}

.demo-button-outline-light {
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.45);
}

.demo-footer {
  display: flex;
  max-width: 1200px;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin: 0 auto;
  padding: 32px 28px 52px;
  color: var(--demo-muted);
  border-top: 1px solid var(--demo-border);
  font-size: 0.75rem;
}

.demo-footer > div {
  display: grid;
}

.demo-footer strong {
  color: var(--demo-text);
  font-size: 0.85rem;
}

.demo-footer p {
  margin: 0;
  text-align: right;
}

/* Responsive */

@media (max-width: 1180px) {
  .stats-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .filters {
    grid-template-columns: 1fr 1fr;
  }

  .filter-search {
    grid-column: span 2;
  }

  .filter-button {
    justify-self: start;
  }
}

@media (max-width: 900px) {
  :root {
    --sidebar-width: 0px;
  }

  .sidebar {
    position: static;
    width: 100%;
    min-height: auto;
    padding: 14px 18px;
    flex-direction: row;
    align-items: center;
    gap: 18px;
  }

  .brand {
    padding: 0;
  }

  .brand-mark {
    width: 36px;
    height: 36px;
  }

  .brand small,
  .sidebar-footer {
    display: none;
  }

  .sidebar-nav {
    display: flex;
    margin-left: auto;
    overflow-x: auto;
  }

  .nav-link {
    padding: 8px 10px;
    white-space: nowrap;
  }

  .admin-main {
    margin-left: 0;
    padding: 34px 20px 58px;
  }

  .demo-header nav a:not(.demo-nav-cta) {
    display: none;
  }

  .demo-hero {
    min-height: auto;
    grid-template-columns: 1fr;
    padding-top: 60px;
  }

  .demo-hero-card {
    max-width: 540px;
  }

  .demo-benefit-grid {
    grid-template-columns: 1fr;
  }

  .demo-benefit-grid article {
    min-height: auto;
  }

  .demo-about {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .demo-about-copy {
    padding-top: 0;
  }

  .demo-cta {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 700px) {
  .sidebar {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
  }

  .sidebar-nav {
    width: 100%;
    margin-left: 0;
  }

  .page-header,
  .section-heading,
  .danger-zone {
    align-items: flex-start;
    flex-direction: column;
  }

  .header-actions {
    width: 100%;
  }

  .header-actions .button {
    flex: 1;
  }

  .stats-grid,
  .split-grid,
  .form-grid,
  .filters {
    grid-template-columns: 1fr;
  }

  .field-span-2,
  .filter-search {
    grid-column: span 1;
  }

  .site-summary {
    grid-template-columns: 1fr;
  }

  .stacked-mobile {
    align-items: stretch;
    flex-direction: column;
  }

  .compact-field {
    min-width: 0;
  }

  .form-actions .button,
  .danger-zone .button {
    width: 100%;
  }

  .danger-zone form {
    width: 100%;
  }

  .demo-disclaimer {
    align-items: flex-start;
    flex-direction: column;
    gap: 2px;
    text-align: left;
  }

  .demo-header {
    min-height: 70px;
    padding: 0 18px;
  }

  .demo-logo {
    max-width: 220px;
  }

  .demo-header nav {
    gap: 0;
  }

  .demo-hero,
  .demo-section {
    padding-right: 18px;
    padding-left: 18px;
  }

  .demo-hero {
    padding-top: 42px;
    padding-bottom: 76px;
  }

  .demo-hero-copy h1 {
    font-size: clamp(2.65rem, 15vw, 4.4rem);
  }

  .demo-hero-card {
    padding: 28px;
  }

  .demo-section {
    padding-top: 76px;
    padding-bottom: 76px;
  }

  .demo-service-grid {
    grid-template-columns: 1fr;
  }

  .demo-service-card {
    min-height: 210px;
  }

  .demo-band {
    padding: 0 18px;
  }

  .demo-cta {
    margin-right: 18px;
    margin-left: 18px;
    border-radius: 22px;
  }

  .demo-footer {
    align-items: flex-start;
    flex-direction: column;
    padding-right: 18px;
    padding-left: 18px;
  }

  .demo-footer p {
    text-align: left;
  }
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}

/* OPSI registry and batch generation */

.registry-stats {
  grid-template-columns: repeat(4, minmax(170px, 1fr));
}

.registry-filters {
  grid-template-columns: minmax(260px, 1.8fr) repeat(4, minmax(150px, 0.8fr));
}

.registry-filters .filter-search {
  grid-column: span 2;
}

.filter-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 9px;
}

.break-all {
  word-break: break-all;
}

.progress-shell {
  width: 100%;
  height: 12px;
  overflow: hidden;
  background: #e9edf4;
  border-radius: 999px;
}

.progress-large {
  height: 16px;
}

.progress-bar {
  min-width: 4px;
  height: 100%;
  background: linear-gradient(90deg, #2458dc, #5f88f6);
  border-radius: inherit;
  transition: width 350ms ease;
}

.job-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-top: 22px;
}

.job-metrics > div {
  min-width: 0;
  padding: 14px;
  background: #f7f9fc;
  border: 1px solid #e7ebf1;
  border-radius: 11px;
}

.job-metrics span,
.job-metrics strong {
  display: block;
}

.job-metrics span {
  margin-bottom: 5px;
  color: var(--admin-muted);
  font-size: 0.72rem;
  font-weight: 700;
}

.job-metrics strong {
  overflow: hidden;
  font-size: 0.85rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.generation-metrics {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.job-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-top: 22px;
  padding-top: 20px;
  border-top: 1px solid var(--admin-border);
}

.alert {
  margin-top: 18px;
  padding: 13px 15px;
  border: 1px solid;
  border-radius: 10px;
  font-size: 0.85rem;
  overflow-wrap: anywhere;
}

.alert-danger {
  color: #8f251e;
  background: #fdf0ef;
  border-color: #f0c8c4;
}

.checkbox-column {
  width: 44px;
  padding-right: 5px;
  padding-left: 5px;
  text-align: center;
}

.table-checkbox {
  width: 17px;
  height: 17px;
  cursor: pointer;
  accent-color: var(--admin-primary);
}

.selection-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 10px;
  margin: -8px -8px 22px;
  padding: 14px;
  background: #f7f9fc;
  border: 1px solid #e4e9f0;
  border-radius: 13px;
}

.selection-group {
  display: grid;
  min-width: 175px;
  margin-right: auto;
  gap: 2px;
}

.selection-group strong {
  font-size: 0.88rem;
}

.selection-toolbar .compact-field {
  min-width: 145px;
  max-width: 190px;
  flex: 1 1 145px;
}

.check-field {
  display: inline-flex;
  min-height: 42px;
  align-items: center;
  gap: 8px;
  color: #405067;
  font-size: 0.82rem;
  font-weight: 650;
}

.check-field input {
  width: 17px;
  height: 17px;
  accent-color: var(--admin-primary);
}

.compact-check {
  padding: 0 4px;
  white-space: nowrap;
}

.batch-card {
  background:
    linear-gradient(135deg, rgba(29, 78, 216, 0.035), transparent 48%),
    #ffffff;
}

.batch-form {
  display: grid;
  grid-template-columns: repeat(4, minmax(150px, 1fr));
  gap: 16px;
}

.batch-form .field small {
  color: var(--admin-muted);
  font-size: 0.72rem;
}

.batch-checks {
  display: grid;
  grid-column: span 2;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-content: center;
  gap: 2px 16px;
  padding: 10px 14px;
  background: #f7f9fc;
  border-radius: 11px;
}

.confirmation-field {
  grid-column: span 2;
}

.batch-submit {
  display: flex;
  grid-column: 1 / -1;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding-top: 18px;
  border-top: 1px solid var(--admin-border);
}

.batch-submit strong {
  color: #43516a;
  font-size: 0.86rem;
}

.generation-form {
  display: grid;
  grid-template-columns: repeat(3, minmax(140px, 1fr)) auto;
  align-items: end;
  gap: 11px;
  margin-top: 22px;
}

.classification-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-top: 22px;
  padding-top: 20px;
  border-top: 1px solid var(--admin-border);
}

.classification-summary > div {
  min-width: 0;
  padding: 11px 12px;
  background: #f7f9fc;
  border-radius: 10px;
}

.classification-summary span,
.classification-summary strong {
  display: block;
}

.classification-summary span {
  color: var(--admin-muted);
  font-size: 0.7rem;
}

.classification-summary strong {
  margin-top: 4px;
  overflow: hidden;
  font-size: 0.82rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.classification-reason {
  margin: 12px 0 0;
  padding: 11px 13px;
  color: #526074;
  background: #f7f9fc;
  border-radius: 9px;
  font-size: 0.82rem;
}

.registry-card {
  background:
    linear-gradient(135deg, rgba(52, 94, 205, 0.04), transparent 52%),
    #ffffff;
}

code {
  padding: 2px 5px;
  background: #edf1f7;
  border-radius: 5px;
  font-family: "SFMono-Regular", Consolas, monospace;
  font-size: 0.88em;
}

@media (max-width: 1180px) {
  .registry-filters {
    grid-template-columns: repeat(3, minmax(160px, 1fr));
  }

  .registry-filters .filter-search {
    grid-column: span 2;
  }

  .job-metrics,
  .generation-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .batch-form {
    grid-template-columns: repeat(2, minmax(170px, 1fr));
  }

  .generation-form {
    grid-template-columns: repeat(2, minmax(150px, 1fr));
  }
}

@media (max-width: 700px) {
  .registry-stats,
  .registry-filters,
  .job-metrics,
  .generation-metrics,
  .batch-form,
  .generation-form,
  .classification-summary {
    grid-template-columns: 1fr;
  }

  .registry-filters .filter-search,
  .batch-checks,
  .confirmation-field {
    grid-column: span 1;
  }

  .batch-checks {
    grid-template-columns: 1fr;
  }

  .filter-actions,
  .job-footer,
  .batch-submit {
    width: 100%;
    align-items: stretch;
    flex-direction: column;
  }

  .filter-actions .button,
  .job-footer .button,
  .batch-submit .button {
    width: 100%;
  }

  .selection-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .selection-toolbar .compact-field {
    width: 100%;
    max-width: none;
  }
}

.field input[readonly] {
  background: color-mix(in srgb, var(--surface-muted) 72%, transparent);
  color: var(--text-muted);
  cursor: not-allowed;
}

.form-note {
  margin: 0;
  padding: 0.85rem 1rem;
  border: 1px solid var(--border);
  border-radius: 0.8rem;
  background: var(--surface-muted);
  color: var(--text-muted);
  font-size: 0.92rem;
}

/* Authentication and closed admin access */

.auth-shell {
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: 32px 18px;
  background:
    radial-gradient(circle at 15% 5%, rgba(59, 130, 246, 0.16), transparent 34%),
    radial-gradient(circle at 85% 90%, rgba(16, 185, 129, 0.12), transparent 30%),
    #eef2f7;
}

.auth-card {
  width: min(100%, 520px);
  padding: clamp(28px, 5vw, 44px);
  background: #ffffff;
  border: 1px solid #dfe5ec;
  border-radius: 22px;
  box-shadow: 0 24px 70px rgba(18, 32, 55, 0.13);
}

.auth-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 32px;
}

.auth-brand strong {
  font-size: 1rem;
}

.auth-card h1 {
  margin-bottom: 12px;
}

.auth-intro,
.auth-footnote,
.password-help {
  color: var(--admin-muted);
}

.auth-form {
  display: grid;
  gap: 18px;
  margin-top: 26px;
}

.auth-submit {
  width: 100%;
  margin-top: 4px;
}

.auth-secondary-form {
  display: flex;
  justify-content: center;
  margin-top: 14px;
}

.auth-footnote {
  margin: 24px 0 0;
  padding-top: 20px;
  border-top: 1px solid var(--admin-border);
  font-size: 0.8rem;
}

.otp-input {
  text-align: center;
  font-size: 1.55rem;
  font-weight: 800;
  letter-spacing: 0.32em;
}

.password-help {
  margin: -4px 0 0;
  font-size: 0.82rem;
}

.alert {
  padding: 13px 15px;
  border: 1px solid;
  border-radius: 10px;
  font-size: 0.87rem;
  overflow-wrap: anywhere;
}

.alert a {
  text-decoration: underline;
}

.alert-error {
  color: #8f251e;
  background: #fdf0ef;
  border-color: #f3c7c2;
}

.alert-success {
  color: #0b6640;
  background: #eaf8f1;
  border-color: #bfe7d1;
}

.alert-warning {
  color: #795400;
  background: #fff8df;
  border-color: #efd88d;
}

.sidebar-account {
  display: grid;
  gap: 3px;
  margin-top: auto;
  padding: 15px 10px 2px;
  border-top: 1px solid rgba(255, 255, 255, 0.09);
}

.sidebar-account strong {
  overflow: hidden;
  color: #ffffff;
  font-size: 0.82rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-account small {
  overflow: hidden;
  color: #91a0b5;
  font-size: 0.72rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-logout {
  margin-top: 10px;
  padding: 7px 10px;
  color: #d7deea;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.76rem;
  font-weight: 700;
}

.sidebar-logout:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.09);
}

.table-actions-wrap {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 7px;
}

.table-actions-wrap .button {
  min-height: 34px;
  padding: 6px 10px;
  font-size: 0.75rem;
}

@media (max-width: 760px) {
  .auth-card {
    padding: 26px 20px;
    border-radius: 16px;
  }

  .otp-input {
    font-size: 1.25rem;
    letter-spacing: 0.2em;
  }
}`;
}

function renderJavaScript(): string {
  return `document.querySelectorAll('[data-current-year]').forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});
`;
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
</IfModule>
`;
}

function renderSitemap(canonicalUrl: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${escapeHtml(canonicalUrl)}</loc></url>
</urlset>
`;
}

function renderDeployInstructions(data: SiteListItem, canonicalUrl: string | null): string {
  const name = data.company.displayName ?? data.company.legalName;
  return `WEBSITE FACTORY - STATIC PRODUCTION EXPORT
==========================================

Podjetje: ${name}
Slug: ${data.site.slug}
Tema: ${data.site.theme}
Domena: ${canonicalUrl ?? 'ni bila vnesena ob izvozu'}

VSEBINA PAKETA
- index.html            glavna stran
- assets/styles.css     celoten izgled strani
- assets/site.js        minimalni JavaScript
- robots.txt            crawler pravila
- sitemap.xml           prisoten, ko je ob izvozu vnesena domena
- .htaccess             varne osnovne Apache nastavitve
- site.json             revizijski snapshot iz Website Factory

NAMESTITEV NA KLASICNI HOSTING (cPanel / DirectAdmin / FTP / SFTP)
1. Razpakiraj ZIP.
2. Vsebino paketa nalozi v document root domene (pogosto public_html/).
3. DNS domene usmeri na hosting po navodilih ponudnika.
4. Vklopi HTTPS/SSL (Let's Encrypt ali ponudnikov SSL).
5. Odpri domeno in preveri desktop + mobilni prikaz, telefon, e-posto in CTA gumbe.

NGINX
Document root nastavi na mapo, kjer je index.html. Za to statično stran Node.js ni potreben.

WORDPRESS HOSTING
Veliko WordPress hosting paketov omogoca tudi navaden document root. Ta ZIP je staticna stran in NI WordPress tema.
Ce mora stran ostati znotraj WordPress CMS-a kot tema, je potreben poseben WordPress theme adapter (.php + WP fields).
Ne nalagaj tega ZIP-a pod Appearance > Themes, ker WordPress tam pricakuje pravo WP temo.

POMEMBNO
- Produkcijski export nima demo opozorila in nima noindex oznake.
- Pred objavo preveri, da je vsebina v Website Factory oznacena kot PUBLISHED.
- Za spremembe po objavi popravi vsebino v Website Factory, ponovno objavi in naredi nov export.
`;
}
