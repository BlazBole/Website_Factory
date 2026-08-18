import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { publicSiteSchema, type PublicSite } from '@website-factory/contracts';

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

function option(name: string): string | undefined {
  const prefix = `--${name}=`;
  return process.argv.find((argument) => argument.startsWith(prefix))?.slice(prefix.length);
}

const positional = process.argv.slice(2).filter((argument) => !argument.startsWith('--'));
const slug = positional[0];
const approved = process.argv.includes('--approved');
const apiBaseUrl = option('api') ?? process.env.API_BASE_URL ?? 'http://localhost:4000';

if (!slug) {
  console.error(
    'Usage: npm run export:static -- <slug> [--approved] [--out=exports/name] [--api=http://localhost:4000]',
  );
  process.exit(1);
}

const outputDirectory = path.resolve(option('out') ?? path.join('exports', slug));
const response = await fetch(`${apiBaseUrl}/api/v1/public/sites/${encodeURIComponent(slug)}`);
if (!response.ok) {
  throw new Error(`Could not load public site ${slug}: ${response.status} ${await response.text()}`);
}

const site = publicSiteSchema.parse(await response.json());
if (approved && site.site.status !== 'PUBLISHED') {
  throw new Error('Approved export requires the site to be PUBLISHED in the admin first.');
}
await mkdir(outputDirectory, { recursive: true });
await Promise.all([
  writeFile(path.join(outputDirectory, 'index.html'), renderHtml(site, approved), 'utf8'),
  writeFile(path.join(outputDirectory, 'styles.css'), renderCss(), 'utf8'),
  writeFile(path.join(outputDirectory, 'script.js'), renderJavaScript(), 'utf8'),
  writeFile(
    path.join(outputDirectory, 'site.json'),
    `${JSON.stringify({ exportedAt: new Date().toISOString(), approved, ...site }, null, 2)}\n`,
    'utf8',
  ),
]);

console.log(`Static site exported to ${outputDirectory}`);
console.log(approved ? 'Approved mode: disclaimer/noindex were removed.' : 'Demo mode: noindex and disclaimer remain enabled.');

function renderHtml(data: PublicSite, isApproved: boolean): string {
  const { company, site } = data;
  if (!site.content) throw new Error('The site has no content.');
  const content = site.content;
  const name = company.displayName ?? company.legalName;
  const location = [company.addressLine1, [company.postalCode, company.city].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ');
  const phoneHref = company.phone ? `tel:${company.phone.replace(/[^+\d]/g, '')}` : null;
  const emailHref = company.email ? `mailto:${company.email}` : null;
  const primaryHref = emailHref ?? phoneHref ?? '#kontakt';

  const services = content.services
    .map(
      (service, index) => `
        <article class="service-card">
          <span>${String(index + 1).padStart(2, '0')}</span>
          <h3>${escapeHtml(service.title)}</h3>
          <p>${escapeHtml(service.description)}</p>
        </article>`,
    )
    .join('');

  const benefits = content.benefits
    .map(
      (benefit) => `
        <article>
          <h3>${escapeHtml(benefit.title)}</h3>
          <p>${escapeHtml(benefit.description)}</p>
        </article>`,
    )
    .join('');

  const paragraphs = content.about.paragraphs
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join('');

  const faq = content.faq
    .map(
      (item) => `
        <details>
          <summary>${escapeHtml(item.question)}</summary>
          <p>${escapeHtml(item.answer)}</p>
        </details>`,
    )
    .join('');

  const disclaimer = isApproved
    ? ''
    : `
      <div class="disclaimer">
        <strong>Konceptna demo stran</strong>
        <span>To ni uradna spletna stran podjetja. Vsebino in storitve mora podjetje pred uporabo potrditi.</span>
      </div>`;

  const contactLines = [
    company.phone && phoneHref
      ? `<a href="${escapeAttribute(phoneHref)}">${escapeHtml(company.phone)}</a>`
      : '',
    company.email && emailHref
      ? `<a href="${escapeAttribute(emailHref)}">${escapeHtml(company.email)}</a>`
      : '',
  ]
    .filter(Boolean)
    .join('');

  const ctaButtons = [
    emailHref
      ? `<a class="button button-light" href="${escapeAttribute(emailHref)}">${escapeHtml(content.cta.label)}</a>`
      : '',
    phoneHref
      ? `<a class="button button-outline" href="${escapeAttribute(phoneHref)}">Pokličite</a>`
      : '',
  ]
    .filter(Boolean)
    .join('');

  return `<!doctype html>
<html lang="sl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(content.seo.title)}</title>
  <meta name="description" content="${escapeAttribute(content.seo.description)}">
  ${isApproved ? '' : '<meta name="robots" content="noindex,nofollow,noimageindex">'}
  <link rel="stylesheet" href="./styles.css">
  <script src="./script.js" defer></script>
</head>
<body class="theme-${escapeAttribute(site.theme)}">
  ${disclaimer}
  <header class="site-header">
    <a class="logo" href="#vrh" aria-label="${escapeAttribute(name)} - začetek">
      <span>${escapeHtml(name.slice(0, 1).toUpperCase())}</span>
      ${escapeHtml(name)}
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="main-navigation" data-nav-toggle>
      Meni
    </button>
    <nav id="main-navigation" data-navigation>
      <a href="#storitve">Storitve</a>
      <a href="#o-nas">O podjetju</a>
      <a href="#vprasanja">Vprašanja</a>
      <a class="nav-cta" href="#kontakt">Kontakt</a>
    </nav>
  </header>

  <main id="vrh">
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">${escapeHtml(content.hero.eyebrow)}</p>
        <h1>${escapeHtml(content.hero.headline)}</h1>
        <p>${escapeHtml(content.hero.subheadline)}</p>
        <div class="actions">
          <a class="button button-primary" href="${escapeAttribute(primaryHref)}">${escapeHtml(content.hero.primaryCtaLabel)}</a>
          <a class="button button-ghost" href="#storitve">Preglej storitve</a>
        </div>
      </div>
      <aside class="contact-card">
        <span class="card-kicker">Hiter stik</span>
        <h2>${escapeHtml(name)}</h2>
        <p>${escapeHtml(location || 'Slovenija')}</p>
        <div class="contact-lines">
          ${contactLines || '<span>Kontaktni podatki bodo dopolnjeni.</span>'}
        </div>
      </aside>
    </section>

    <section class="section" id="storitve">
      <div class="section-heading">
        <p class="eyebrow">Kaj lahko uredimo</p>
        <h2>Pregled možnih storitev</h2>
        <p>Končni obseg se potrdi neposredno s podjetjem pred začetkom sodelovanja.</p>
      </div>
      <div class="service-grid">${services}</div>
    </section>

    <section class="benefit-band">
      <div class="benefit-grid">${benefits}</div>
    </section>

    <section class="section about" id="o-nas">
      <div>
        <p class="eyebrow">Predstavitev</p>
        <h2>${escapeHtml(content.about.title)}</h2>
      </div>
      <div class="about-copy">${paragraphs}</div>
    </section>

    <section class="section faq" id="vprasanja">
      <div class="section-heading">
        <p class="eyebrow">Pred povpraševanjem</p>
        <h2>Pogosta vprašanja</h2>
      </div>
      <div class="faq-list">${faq}</div>
    </section>

    <section class="cta" id="kontakt">
      <div>
        <p class="eyebrow">Naslednji korak</p>
        <h2>${escapeHtml(content.cta.headline)}</h2>
        <p>${escapeHtml(content.cta.text)}</p>
      </div>
      <div class="actions">${ctaButtons || '<span>Kontaktni podatki še niso vneseni.</span>'}</div>
    </section>
  </main>

  <footer>
    <div>
      <strong>${escapeHtml(name)}</strong>
      <span>${escapeHtml(location || 'Slovenija')}</span>
    </div>
    <p>© <span data-current-year></span> ${escapeHtml(name)}</p>
  </footer>
</body>
</html>
`;
}

function renderCss(): string {
  return `:root {
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #152033;
  background: #f7f9fc;
  font-synthesis: none;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  --bg: #f7f9fc;
  --surface: #ffffff;
  --text: #152033;
  --muted: #647087;
  --accent: #2156d9;
  --accent-dark: #143d9f;
  --border: #dfe6ef;
  --dark: #111a2c;
  margin: 0;
  color: var(--text);
  background: var(--bg);
  line-height: 1.55;
}
body.theme-warm {
  --bg: #fbf8f4;
  --text: #33251f;
  --muted: #76675f;
  --accent: #9b5237;
  --accent-dark: #703520;
  --border: #eadfd7;
  --dark: #2f211d;
}
body.theme-emerald {
  --bg: #f4f9f7;
  --text: #142b25;
  --muted: #5c746d;
  --accent: #13795b;
  --accent-dark: #0a5740;
  --border: #d7e8e2;
  --dark: #102721;
}
a { color: inherit; text-decoration: none; }
h1, h2, h3, p { margin-top: 0; }
h1, h2, h3 { line-height: 1.08; letter-spacing: -0.035em; }
.disclaimer {
  display: flex;
  justify-content: center;
  gap: 12px;
  padding: 9px 20px;
  color: #5c4510;
  background: #fff6cf;
  border-bottom: 1px solid #eadb93;
  font-size: .76rem;
  text-align: center;
}
.site-header {
  display: flex;
  max-width: 1200px;
  min-height: 78px;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin: 0 auto;
  padding: 0 28px;
}
.logo { display: flex; align-items: center; gap: 11px; font-size: .92rem; font-weight: 800; }
.logo span {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  color: #fff;
  background: var(--accent);
  border-radius: 11px;
}
nav { display: flex; align-items: center; gap: 26px; color: var(--muted); font-size: .84rem; font-weight: 700; }
nav a:hover { color: var(--accent); }
.nav-cta { padding: 8px 13px; color: #fff !important; background: var(--accent); border-radius: 999px; }
.nav-toggle { display: none; }
.hero {
  display: grid;
  max-width: 1200px;
  min-height: 610px;
  grid-template-columns: minmax(0, 1.45fr) minmax(300px, .7fr);
  align-items: center;
  gap: clamp(42px, 8vw, 110px);
  margin: 0 auto;
  padding: 82px 28px 108px;
}
.hero h1 { max-width: 820px; margin-bottom: 24px; font-size: clamp(3rem, 6.1vw, 6.4rem); line-height: .99; letter-spacing: -.068em; }
.hero-copy > p:not(.eyebrow) { max-width: 680px; margin-bottom: 30px; color: var(--muted); font-size: clamp(1.03rem, 1.8vw, 1.22rem); }
.eyebrow { margin-bottom: 13px; color: var(--accent); font-size: .72rem; font-weight: 850; letter-spacing: .16em; text-transform: uppercase; }
.actions { display: flex; flex-wrap: wrap; gap: 11px; }
.button { display: inline-flex; min-height: 48px; align-items: center; justify-content: center; padding: 11px 19px; border: 1px solid transparent; border-radius: 999px; font-size: .86rem; font-weight: 780; }
.button-primary { color: #fff; background: var(--accent); }
.button-ghost { border-color: var(--border); }
.button-light { color: var(--accent-dark); background: #fff; }
.button-outline { color: #fff; border-color: rgba(255,255,255,.45); }
.contact-card { padding: 36px; color: #fff; background: var(--dark); border-radius: 26px; box-shadow: 0 30px 80px rgba(20,32,52,.16); }
.card-kicker { display: block; margin-bottom: 42px; color: rgba(255,255,255,.62); font-size: .71rem; font-weight: 760; letter-spacing: .13em; text-transform: uppercase; }
.contact-card h2 { margin-bottom: 12px; font-size: clamp(1.8rem, 3vw, 2.65rem); }
.contact-card > p { color: rgba(255,255,255,.68); }
.contact-lines { display: grid; gap: 8px; margin-top: 30px; padding-top: 22px; border-top: 1px solid rgba(255,255,255,.14); }
.contact-lines a, .contact-lines span { overflow-wrap: anywhere; color: #fff; font-size: .9rem; font-weight: 700; }
.section { max-width: 1200px; margin: 0 auto; padding: 104px 28px; }
.section-heading { max-width: 680px; margin-bottom: 48px; }
.section-heading h2, .about h2 { margin-bottom: 16px; font-size: clamp(2.2rem, 4.5vw, 4.3rem); line-height: 1.03; letter-spacing: -.055em; }
.section-heading > p:not(.eyebrow) { color: var(--muted); }
.service-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 14px; }
.service-card { min-height: 235px; padding: 30px; background: var(--surface); border: 1px solid var(--border); border-radius: 20px; }
.service-card > span { display: block; margin-bottom: 52px; color: var(--accent); font-size: .7rem; font-weight: 850; }
.service-card h3 { margin-bottom: 10px; font-size: 1.3rem; }
.service-card p { margin-bottom: 0; color: var(--muted); font-size: .9rem; }
.benefit-band { padding: 0 28px; }
.benefit-grid { display: grid; max-width: 1144px; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 1px; margin: 0 auto; overflow: hidden; color: #fff; border-radius: 24px; }
.benefit-grid article { min-height: 245px; padding: 38px; background: var(--dark); }
.benefit-grid p { margin-bottom: 0; color: rgba(255,255,255,.66); }
.about { display: grid; grid-template-columns: minmax(0,.8fr) minmax(0,1fr); gap: clamp(50px,10vw,145px); }
.about-copy { padding-top: 30px; color: var(--muted); }
.faq { padding-top: 70px; }
.faq-list { max-width: 880px; }
details { border-top: 1px solid var(--border); }
details:last-child { border-bottom: 1px solid var(--border); }
summary { padding: 22px 0; cursor: pointer; font-weight: 760; }
details p { max-width: 750px; margin: -4px 0 24px; color: var(--muted); }
.cta { display: flex; max-width: 1144px; min-height: 310px; align-items: center; justify-content: space-between; gap: 40px; margin: 40px auto 100px; padding: clamp(34px,6vw,72px); color: #fff; background: var(--accent-dark); border-radius: 28px; }
.cta > div:first-child { max-width: 670px; }
.cta .eyebrow { color: rgba(255,255,255,.62); }
.cta h2 { margin-bottom: 14px; font-size: clamp(2.2rem,4.5vw,4.2rem); }
.cta p:not(.eyebrow) { margin-bottom: 0; color: rgba(255,255,255,.72); }
footer { display: flex; max-width: 1200px; align-items: center; justify-content: space-between; gap: 24px; margin: 0 auto; padding: 32px 28px 52px; color: var(--muted); border-top: 1px solid var(--border); font-size: .78rem; }
footer > div { display: grid; }
footer strong { color: var(--text); }
footer p { margin: 0; }
@media (max-width: 900px) {
  .hero { min-height: auto; grid-template-columns: 1fr; padding-top: 60px; }
  .contact-card { max-width: 540px; }
  .benefit-grid { grid-template-columns: 1fr; }
  .benefit-grid article { min-height: auto; }
  .about { grid-template-columns: 1fr; gap: 12px; }
  .about-copy { padding-top: 0; }
  .cta { align-items: flex-start; flex-direction: column; }
}
@media (max-width: 680px) {
  .disclaimer { align-items: flex-start; flex-direction: column; gap: 2px; text-align: left; }
  .site-header { position: relative; min-height: 70px; padding: 0 18px; }
  .nav-toggle { display: inline-flex; padding: 8px 11px; color: var(--text); background: transparent; border: 1px solid var(--border); border-radius: 9px; }
  nav { position: absolute; top: 64px; right: 18px; z-index: 10; display: none; min-width: 190px; align-items: stretch; flex-direction: column; gap: 4px; padding: 12px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; box-shadow: 0 20px 60px rgba(20,32,52,.14); }
  nav.open { display: flex; }
  nav a { padding: 8px; }
  .hero, .section { padding-right: 18px; padding-left: 18px; }
  .hero { padding-top: 42px; padding-bottom: 76px; }
  .hero h1 { font-size: clamp(2.65rem,15vw,4.4rem); }
  .contact-card { padding: 28px; }
  .section { padding-top: 76px; padding-bottom: 76px; }
  .service-grid { grid-template-columns: 1fr; }
  .benefit-band { padding: 0 18px; }
  .cta { margin-right: 18px; margin-left: 18px; border-radius: 22px; }
  footer { align-items: flex-start; flex-direction: column; padding-right: 18px; padding-left: 18px; }
}
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
`;
}

function renderJavaScript(): string {
  return `const toggle = document.querySelector('[data-nav-toggle]');
const navigation = document.querySelector('[data-navigation]');

toggle?.addEventListener('click', () => {
  const open = navigation?.classList.toggle('open') ?? false;
  toggle.setAttribute('aria-expanded', String(open));
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navigation.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
  });
});

document.querySelectorAll('[data-current-year]').forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});
`;
}
