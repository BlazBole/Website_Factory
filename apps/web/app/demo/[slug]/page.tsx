import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getPublicSiteData } from '@/lib/api';

export const dynamic = 'force-dynamic';

const loadSite = cache((slug: string) => getPublicSiteData(slug));

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadSite(slug);
  const content = data?.site.content;

  if (!data || !content) {
    return { title: 'Demo stran ni najdena', robots: { index: false, follow: false } };
  }

  return {
    title: content.seo.title,
    description: content.seo.description,
    robots: {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false, noimageindex: true },
    },
  };
}

export default async function DemoSitePage({ params }: { params: Params }) {
  const { slug } = await params;
  const data = await loadSite(slug);
  if (!data || !data.site.content) notFound();

  const { company, site } = data;
  const content = site.content!;
  const name = company.displayName ?? company.legalName;
  const location = [company.addressLine1, [company.postalCode, company.city].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ');
  const phoneHref = company.phone ? `tel:${company.phone.replace(/[^+\d]/g, '')}` : null;
  const emailHref = company.email ? `mailto:${company.email}` : null;
  const primaryHref = emailHref ?? phoneHref ?? '#kontakt';

  return (
    <div className={`demo-site theme-${site.theme}`}>
      <div className="demo-disclaimer">
        <strong>Konceptna demo stran</strong>
        <span>To ni uradna spletna stran podjetja. Vsebino in storitve mora podjetje pred uporabo potrditi.</span>
      </div>

      <header className="demo-header">
        <a className="demo-logo" href="#vrh" aria-label={`${name} - začetek`}>
          <span>{name.slice(0, 1).toUpperCase()}</span>
          {name}
        </a>
        <nav aria-label="Glavna navigacija">
          <a href="#storitve">Storitve</a>
          <a href="#o-nas">O podjetju</a>
          <a href="#pogosta-vprasanja">Vprašanja</a>
          <a className="demo-nav-cta" href="#kontakt">Kontakt</a>
        </nav>
      </header>

      <main id="vrh">
        <section className="demo-hero">
          <div className="demo-hero-copy">
            <p className="demo-eyebrow">{content.hero.eyebrow}</p>
            <h1>{content.hero.headline}</h1>
            <p>{content.hero.subheadline}</p>
            <div className="demo-actions">
              <a className="demo-button demo-button-primary" href={primaryHref}>
                {content.hero.primaryCtaLabel}
              </a>
              <a className="demo-button demo-button-ghost" href="#storitve">
                Preglej storitve
              </a>
            </div>
          </div>
          <aside className="demo-hero-card">
            <span className="demo-card-kicker">Hiter stik</span>
            <h2>{name}</h2>
            {location ? <p>{location}</p> : <p>Slovenija</p>}
            <div className="demo-contact-lines">
              {company.phone && phoneHref ? <a href={phoneHref}>{company.phone}</a> : null}
              {company.email && emailHref ? <a href={emailHref}>{company.email}</a> : null}
              {!company.phone && !company.email ? <span>Kontaktni podatki bodo dopolnjeni.</span> : null}
            </div>
          </aside>
        </section>

        <section className="demo-section" id="storitve">
          <div className="demo-section-heading">
            <p className="demo-eyebrow">Kaj lahko uredimo</p>
            <h2>Pregled možnih storitev</h2>
            <p>Končni obseg se potrdi neposredno s podjetjem pred začetkom sodelovanja.</p>
          </div>
          <div className="demo-service-grid">
            {content.services.map((service, index) => (
              <article className="demo-service-card" key={service.title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="demo-band">
          <div className="demo-benefit-grid">
            {content.benefits.map((benefit) => (
              <article key={benefit.title}>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="demo-section demo-about" id="o-nas">
          <div>
            <p className="demo-eyebrow">Predstavitev</p>
            <h2>{content.about.title}</h2>
          </div>
          <div className="demo-about-copy">
            {content.about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </section>

        <section className="demo-section demo-faq" id="pogosta-vprasanja">
          <div className="demo-section-heading">
            <p className="demo-eyebrow">Pred povpraševanjem</p>
            <h2>Pogosta vprašanja</h2>
          </div>
          <div className="demo-faq-list">
            {content.faq.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="demo-cta" id="kontakt">
          <div>
            <p className="demo-eyebrow">Naslednji korak</p>
            <h2>{content.cta.headline}</h2>
            <p>{content.cta.text}</p>
          </div>
          <div className="demo-cta-actions">
            {emailHref ? <a className="demo-button demo-button-light" href={emailHref}>{content.cta.label}</a> : null}
            {phoneHref ? <a className="demo-button demo-button-outline-light" href={phoneHref}>Pokličite</a> : null}
            {!emailHref && !phoneHref ? <span>Kontaktni podatki še niso vneseni.</span> : null}
          </div>
        </section>
      </main>

      <footer className="demo-footer">
        <div>
          <strong>{name}</strong>
          <span>{location || 'Slovenija'}</span>
        </div>
        <p>Koncept pripravil Website Factory MVP · noindex demo</p>
      </footer>
    </div>
  );
}
