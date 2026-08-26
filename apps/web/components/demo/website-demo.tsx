import type { PublicSite, WebsiteExperience } from '@website-factory/contracts';
import type { CSSProperties } from 'react';
import { getExperiencePresentation } from '@/lib/website-experience';
import { DemoIcon, type DemoIconName } from './demo-icons';
import { DemoInteractions } from './demo-interactions';

type Props = {
  data: PublicSite;
  demo?: boolean;
};

type ContactData = {
  name: string;
  location: string;
  phoneHref: string | null;
  emailHref: string | null;
  primaryHref: string;
};

const serviceIcons: DemoIconName[] = ['spark', 'document', 'tools', 'check', 'calendar', 'star'];

function contactData(data: PublicSite): ContactData {
  const { company } = data;
  const name = company.displayName ?? company.legalName;
  const location = [company.addressLine1, [company.postalCode, company.city].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ');
  const phoneHref = company.phone ? `tel:${company.phone.replace(/[^+\d]/g, '')}` : null;
  const emailHref = company.email ? `mailto:${company.email}` : null;
  return {
    name,
    location,
    phoneHref,
    emailHref,
    primaryHref: phoneHref ?? emailHref ?? '#kontakt',
  };
}

function Header({ data, contact }: { data: PublicSite; contact: ContactData }) {
  const presentation = getExperiencePresentation(data.company.niche);
  const contactLabel = data.company.niche === 'hairdresser' || data.company.niche === 'health'
    ? 'Rezervacija'
    : 'Hiter stik';

  return (
    <header className="wf-header" data-reveal data-header>
      <a className="wf-brand" href="#vrh" aria-label={`${contact.name} – začetek`}>
        <span className="wf-brand-mark" aria-hidden="true">{contact.name.slice(0, 1).toUpperCase()}</span>
        <span className="wf-brand-copy"><strong>{contact.name}</strong><small>{presentation.heroKicker}</small></span>
      </a>
      <button
        className="wf-menu-toggle"
        type="button"
        aria-expanded="false"
        aria-controls="wf-primary-nav"
        aria-label="Odpri glavni meni"
        data-menu-toggle
      >
        <span className="wf-menu-label">Meni</span>
        <span className="wf-menu-icon" aria-hidden="true"><i /><i /><i /></span>
      </button>
      <nav className="wf-nav" id="wf-primary-nav" aria-label="Glavna navigacija" data-menu>
        <div className="wf-nav-mobile-brand" aria-hidden="true">
          <span className="wf-brand-mark">{contact.name.slice(0, 1).toUpperCase()}</span>
          <span><strong>{contact.name}</strong><small>{presentation.heroKicker}</small></span>
        </div>
        <div className="wf-nav-links">
          {presentation.navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
          <a className="wf-nav-cta" href={contact.primaryHref}>{contactLabel}<DemoIcon name="arrow" /></a>
        </div>
        <p className="wf-nav-mobile-note">Vse bistvene informacije in najhitrejša pot do naslednjega koraka.</p>
      </nav>
    </header>
  );
}

function ExpertVisual({ contact }: { contact: ContactData }) {
  return (
    <div className="wf-visual wf-visual-expert" data-parallax>
      <div className="wf-orbit wf-orbit-one" />
      <div className="wf-orbit wf-orbit-two" />
      <article className="wf-float-card wf-float-main">
        <div className="wf-card-topline"><span>Pregled sodelovanja</span><b><i /> pripravljeno</b></div>
        <strong className="wf-metric">01</strong>
        <p>jasen prvi korak</p>
        <div className="wf-mini-bars" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      </article>
      <article className="wf-float-card wf-float-small wf-float-a"><DemoIcon name="document" /><span><strong>Strukturirano</strong><small>vse bistveno na enem mestu</small></span></article>
      <article className="wf-float-card wf-float-small wf-float-b"><DemoIcon name="location" /><span><strong>{contact.location || 'Slovenija'}</strong><small>lokalno in dostopno</small></span></article>
    </div>
  );
}

function AppointmentVisual() {
  return (
    <div className="wf-visual wf-visual-appointment" data-parallax>
      <div className="wf-soft-blob" />
      <article className="wf-appointment-card">
        <div className="wf-card-topline"><span>Izbira termina</span><b><i /> po potrditvi</b></div>
        <div className="wf-calendar-head"><strong>Naslednji termini</strong><DemoIcon name="calendar" /></div>
        <div className="wf-calendar-row"><span>PON<small>09</small></span><span className="is-active">TOR<small>10</small></span><span>SRE<small>11</small></span><span>ČET<small>12</small></span></div>
        <div className="wf-slot-preview"><span>09:00</span><span className="is-active">11:30</span><span>15:00</span></div>
      </article>
      <article className="wf-float-card wf-float-small wf-float-a"><DemoIcon name="spark" /><span><strong>Osebna izkušnja</strong><small>storitve po dogovoru</small></span></article>
    </div>
  );
}

function RapidVisual({ contact }: { contact: ContactData }) {
  return (
    <div className="wf-visual wf-visual-rapid" data-parallax>
      <div className="wf-radar"><i /><i /><i /><span /></div>
      <article className="wf-rapid-card">
        <span className="wf-rapid-icon"><DemoIcon name="call" /></span>
        <small>Hiter kontakt</small>
        <strong>{contact.phoneHref ? 'Kliknite in pokličite' : 'Pošljite opis težave'}</strong>
        <p>lokacija · opis · želeni termin</p>
      </article>
      <article className="wf-float-card wf-float-small wf-float-a"><DemoIcon name="tools" /><span><strong>Praktičen naslednji korak</strong><small>brez dolgih obrazcev</small></span></article>
    </div>
  );
}

function ShowcaseVisual({ data }: { data: PublicSite }) {
  const services = data.site.content?.services.slice(0, 4) ?? [];
  return (
    <div className="wf-visual wf-visual-showcase" data-parallax>
      {services.map((service, index) => (
        <article className={`wf-showcase-tile wf-showcase-${index + 1}`} key={service.title}>
          <span>{String(index + 1).padStart(2, '0')}</span><strong>{service.title}</strong>
        </article>
      ))}
      <div className="wf-showcase-stamp"><DemoIcon name="spark" /><span>projekt<br />po meri</span></div>
    </div>
  );
}

function LocalVisual({ contact }: { contact: ContactData }) {
  return (
    <div className="wf-visual wf-visual-local" data-parallax>
      <div className="wf-local-map" aria-hidden="true"><i /><i /><i /><span><DemoIcon name="location" /></span></div>
      <article className="wf-local-card">
        <small>Lokacija</small><strong>{contact.location || 'Slovenija'}</strong>
        <p>Pred obiskom preverite ponudbo in razpoložljivost.</p>
      </article>
      <article className="wf-float-card wf-float-small wf-float-a"><DemoIcon name="star" /><span><strong>Enostaven obisk</strong><small>vse informacije na enem mestu</small></span></article>
    </div>
  );
}

function HeroVisual({ experience, data, contact }: { experience: WebsiteExperience; data: PublicSite; contact: ContactData }) {
  if (experience === 'appointment') return <AppointmentVisual />;
  if (experience === 'rapid_service') return <RapidVisual contact={contact} />;
  if (experience === 'project_showcase') return <ShowcaseVisual data={data} />;
  if (experience === 'local_business') return <LocalVisual contact={contact} />;
  return <ExpertVisual contact={contact} />;
}

function Hero({ data, contact }: { data: PublicSite; contact: ContactData }) {
  const content = data.site.content!;
  const presentation = getExperiencePresentation(data.company.niche);
  const primaryHref = presentation.key === 'rapid_service' && contact.phoneHref
    ? contact.phoneHref
    : presentation.conversionAnchor;

  return (
    <section className="wf-hero wf-section" id="vrh">
      <div className="wf-container wf-hero-grid">
        <div className="wf-hero-copy">
          <p className="wf-eyebrow" data-reveal>{content.hero.eyebrow}</p>
          <h1 data-reveal style={{ '--wf-delay': '70ms' } as CSSProperties}>{content.hero.headline}</h1>
          <p className="wf-hero-lead" data-reveal style={{ '--wf-delay': '140ms' } as CSSProperties}>{content.hero.subheadline}</p>
          <div className="wf-actions" data-reveal style={{ '--wf-delay': '210ms' } as CSSProperties}>
            <a className="wf-button wf-button-primary" href={primaryHref}>{presentation.primaryLabel}<DemoIcon name="arrow" /></a>
            <a className="wf-text-link" href={presentation.navigation[0]?.href ?? '#storitve'}>{presentation.secondaryLabel}<span aria-hidden="true">↓</span></a>
          </div>
          <ul className="wf-trust-list" data-reveal style={{ '--wf-delay': '280ms' } as CSSProperties}>
            {content.benefits.slice(0, 3).map((benefit) => <li key={benefit.title}><DemoIcon name="check" />{benefit.title}</li>)}
          </ul>
        </div>
        <div data-reveal style={{ '--wf-delay': '150ms' } as CSSProperties}>
          <HeroVisual experience={presentation.key} data={data} contact={contact} />
        </div>
      </div>
      <a className="wf-scroll-cue" href={presentation.navigation[0]?.href ?? '#storitve'} aria-label="Pomakni se do ponudbe"><span /></a>
    </section>
  );
}

function Services({ data }: { data: PublicSite }) {
  const content = data.site.content!;
  const presentation = getExperiencePresentation(data.company.niche);
  const sectionId = presentation.key === 'local_business' ? 'ponudba' : 'storitve';
  const services = content.services.slice(0, 6);
  const featuredIndex = services.length >= 3 ? 2 : 0;

  return (
    <section className="wf-section wf-services" id={sectionId}>
      <div className="wf-container">
        <div className="wf-section-heading" data-reveal>
          <div><p className="wf-eyebrow">{presentation.servicesEyebrow}</p><h2>{presentation.servicesTitle}</h2></div>
          <p>{presentation.servicesText}</p>
        </div>
        <div className="wf-services-grid" data-count={services.length}>
          {services.map((service, index) => (
            <article
              className={`wf-service-card${index === featuredIndex ? ' is-featured' : ''}`}
              key={service.title}
              data-reveal
              data-service-card
              style={{ '--wf-delay': `${(index % 3) * 70}ms` } as CSSProperties}
            >
              <span className="wf-service-no">{String(index + 1).padStart(2, '0')}</span>
              <span className="wf-service-icon"><DemoIcon name={serviceIcons[index % serviceIcons.length] ?? 'spark'} /></span>
              <h3>{service.title}</h3><p>{service.description}</p>
              <a href={presentation.conversionAnchor}>Preverite možnosti <DemoIcon name="arrow" /></a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ExpertModule({ data }: { data: PublicSite }) {
  const steps = ['Uvodni pogovor', 'Pregled izhodišča', 'Dogovor o naslednjem koraku'];
  return <section className="wf-section wf-process" id="proces"><div className="wf-container"><div className="wf-section-heading" data-reveal><div><p className="wf-eyebrow">Pregleden pristop</p><h2>Od vprašanja do jasnega naslednjega koraka</h2></div><p>Vsebina je zasnovana tako, da obiskovalec razume proces, še preden pošlje povpraševanje.</p></div><div className="wf-process-grid">{steps.map((step, index) => <article key={step} data-reveal style={{ '--wf-delay': `${index * 90}ms` } as CSSProperties}><span>0{index + 1}</span><h3>{step}</h3><p>{data.site.content!.benefits[index]?.description}</p></article>)}</div></div></section>;
}

function AppointmentModule() {
  const days = ['Ponedeljek', 'Torek', 'Sreda', 'Četrtek', 'Petek'];
  const slots = ['09:00', '10:30', '12:00', '14:30', '16:00'];
  return (
    <section className="wf-section wf-booking" id="termin">
      <div className="wf-container wf-booking-shell">
        <div className="wf-booking-copy" data-reveal><p className="wf-eyebrow">Primer rezervacije</p><h2>Izberite želeni dan in uro</h2><p>Interaktivni prikaz spodaj je demo. Produkcijska WordPress tema podpira Forminator, zunanjo booking povezavo ali shortcode booking vtičnika.</p><div className="wf-booking-selection"><DemoIcon name="calendar" /><span><small>Izbrani termin</small><strong data-booking-selection>Izberite čas</strong></span></div></div>
        <div className="wf-calendar-panel" data-reveal style={{ '--wf-delay': '100ms' } as CSSProperties}>
          <div className="wf-calendar-days">{days.map((day, index) => <span key={day} className={index === 1 ? 'is-active' : ''}><small>{day.slice(0, 3)}</small><strong>{10 + index}</strong></span>)}</div>
          <div className="wf-calendar-slots">{slots.map((slot, index) => <button key={slot} type="button" data-booking-slot={`${days[1]}, ${slot}`} aria-pressed="false" className={index === 1 ? 'is-popular' : ''}>{slot}</button>)}</div>
          <p><DemoIcon name="clock" /> Dejanski termin se potrdi po oddaji rezervacije.</p>
        </div>
      </div>
    </section>
  );
}

function RapidModule({ data, contact }: { data: PublicSite; contact: ContactData }) {
  const steps = [
    ['Lokacija', contact.location || 'Kraj izvedbe'],
    ['Opis', 'Kaj se je zgodilo oziroma kaj potrebujete'],
    ['Dogovor', 'Potrditev možnosti, termina in obsega'],
  ];
  return (
    <>
      <section className="wf-rapid-band" id="hiter-stik"><div className="wf-container"><div data-reveal><p className="wf-eyebrow">Najhitrejša pot</p><h2>{contact.phoneHref ? 'Pokličite in na kratko opišite situacijo' : 'Pošljite lokacijo in kratek opis situacije'}</h2></div><a className="wf-button wf-button-light" href={contact.phoneHref ?? contact.emailHref ?? '#kontakt'}><DemoIcon name={contact.phoneHref ? 'call' : 'mail'} />{contact.phoneHref ? data.company.phone : 'Pošljite povpraševanje'}</a></div></section>
      <section className="wf-section wf-process" id="proces"><div className="wf-container"><div className="wf-process-grid">{steps.map(([title, text], index) => <article key={title} data-reveal style={{ '--wf-delay': `${index * 90}ms` } as CSSProperties}><span>0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>
      <section className="wf-service-area" id="obmocje"><div className="wf-container" data-reveal><DemoIcon name="location" /><div><small>Območje izvedbe</small><strong>{contact.location || 'Lokacijo izvedbe potrdite ob stiku'}</strong></div><p>Obseg, prihod in morebitni stroški poti se vedno potrdijo neposredno z izvajalcem.</p></div></section>
    </>
  );
}

function ShowcaseModule({ data }: { data: PublicSite }) {
  const services = data.site.content!.services.slice(0, 4);
  return (
    <section className="wf-section wf-showcase" id="izvedbe"><div className="wf-container"><div className="wf-section-heading" data-reveal><div><p className="wf-eyebrow">Vizualna predstavitev</p><h2>Prostor za izvedbe, materiale in podrobnosti</h2></div><p>Pred objavo se abstraktne kartice zamenjajo z resničnimi fotografijami potrjenih projektov.</p></div><div className="wf-showcase-grid">{services.map((service, index) => <article key={service.title} className={`wf-project-card wf-project-${index + 1}`} data-reveal style={{ '--wf-delay': `${index * 70}ms` } as CSSProperties}><span>0{index + 1}</span><div><small>Možnost izvedbe</small><h3>{service.title}</h3><p>{service.description}</p></div></article>)}</div><div className="wf-project-note" id="projekt" data-reveal><DemoIcon name="document" /><div><strong>Za natančnejšo oceno pripravite</strong><p>kratek opis, lokacijo, okvirne mere in fotografije trenutnega stanja.</p></div><a href="#kontakt">Pošljite projekt <DemoIcon name="arrow" /></a></div></div></section>
  );
}

function LocalModule({ data, contact }: { data: PublicSite; contact: ContactData }) {
  return (
    <section className="wf-section wf-visit" id="obisk"><div className="wf-container wf-visit-grid"><div className="wf-visit-card" data-reveal><span className="wf-visit-icon"><DemoIcon name="location" /></span><p className="wf-eyebrow">Obisk in lokacija</p><h2>{contact.location || 'Lokacijo preverite neposredno pri ponudniku'}</h2><p>Pred obiskom potrdite odpiralni čas, razpoložljivost, rezervacijo ali možnost prevzema.</p><div className="wf-contact-pills">{data.company.phone && contact.phoneHref ? <a href={contact.phoneHref}><DemoIcon name="call" />{data.company.phone}</a> : null}{data.company.email && contact.emailHref ? <a href={contact.emailHref}><DemoIcon name="mail" />{data.company.email}</a> : null}</div></div><div className="wf-local-offer" data-reveal style={{ '--wf-delay': '100ms' } as CSSProperties}><p className="wf-eyebrow">Pred odhodom</p>{['Preverite aktualno ponudbo', 'Potrdite rezervacijo ali naročilo', 'Vprašajte za posebne zahteve'].map((item, index) => <div key={item}><span>0{index + 1}</span><strong>{item}</strong></div>)}<a className="wf-button wf-button-primary" href="#kontakt">Vzpostavite stik<DemoIcon name="arrow" /></a></div></div></section>
  );
}

function ExperienceModule({ data, contact }: { data: PublicSite; contact: ContactData }) {
  const experience = getExperiencePresentation(data.company.niche).key;
  if (experience === 'appointment') return <AppointmentModule />;
  if (experience === 'rapid_service') return <RapidModule data={data} contact={contact} />;
  if (experience === 'project_showcase') return <ShowcaseModule data={data} />;
  if (experience === 'local_business') return <LocalModule data={data} contact={contact} />;
  return <ExpertModule data={data} />;
}

function About({ data }: { data: PublicSite }) {
  const content = data.site.content!;
  return (
    <section className="wf-section wf-about" id="o-nas"><div className="wf-container wf-about-grid"><div className="wf-about-art" data-reveal><div className="wf-about-monogram">{(data.company.displayName ?? data.company.legalName).slice(0, 1).toUpperCase()}</div><div className="wf-about-card"><DemoIcon name="spark" /><span><small>Osnova predstavitve</small><strong>javni podatki + potrjena vsebina</strong></span></div></div><div className="wf-about-copy" data-reveal style={{ '--wf-delay': '100ms' } as CSSProperties}><p className="wf-eyebrow">Predstavitev</p><h2>{content.about.title}</h2>{content.about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<ul>{content.benefits.slice(0, 3).map((benefit) => <li key={benefit.title}><DemoIcon name="check" /><span><strong>{benefit.title}</strong><small>{benefit.description}</small></span></li>)}</ul></div></div></section>
  );
}

function Faq({ data }: { data: PublicSite }) {
  return <section className="wf-section wf-faq" id="pogosta-vprasanja"><div className="wf-container wf-faq-grid"><div data-reveal><p className="wf-eyebrow">Pred prvim stikom</p><h2>Pogosta vprašanja</h2><p>Odgovori so pripravljeni kot osnova in jih podjetje pred objavo potrdi ali dopolni.</p></div><div className="wf-faq-list" data-reveal style={{ '--wf-delay': '100ms' } as CSSProperties}>{data.site.content!.faq.map((item, index) => <details key={item.question} open={index === 0}><summary>{item.question}<span>+</span></summary><p>{item.answer}</p></details>)}</div></div></section>;
}

function Contact({ data, contact, demo }: { data: PublicSite; contact: ContactData; demo: boolean }) {
  const content = data.site.content!;
  const presentation = getExperiencePresentation(data.company.niche);
  const formTitle = presentation.key === 'appointment'
    ? 'Predlagajte termin'
    : presentation.key === 'project_showcase'
      ? 'Opišite projekt'
      : 'Pošljite povpraševanje';

  return (
    <section className="wf-contact" id="kontakt">
      <div className="wf-container wf-contact-grid">
        <div className="wf-contact-copy" data-reveal>
          <p className="wf-eyebrow">{presentation.conversionEyebrow}</p>
          <h2>{content.cta.headline || presentation.conversionTitle}</h2>
          <p>{content.cta.text || presentation.conversionText}</p>
          <div className="wf-contact-details">
            {data.company.phone && contact.phoneHref ? <a href={contact.phoneHref}><small>Telefon</small><strong>{data.company.phone}</strong></a> : null}
            {data.company.email && contact.emailHref ? <a href={contact.emailHref}><small>E-pošta</small><strong>{data.company.email}</strong></a> : null}
            {contact.location ? <span><small>Lokacija</small><strong>{contact.location}</strong></span> : null}
          </div>
        </div>
        <div className="wf-form-card" data-reveal style={{ '--wf-delay': '100ms' } as CSSProperties}>
          <div className="wf-form-heading">
            <span><DemoIcon name={presentation.key === 'appointment' ? 'calendar' : 'mail'} /></span>
            <div><small>{demo ? 'Kontaktni obrazec' : 'Neposreden stik'}</small><h3>{formTitle}</h3></div>
          </div>
          {demo ? (
            <form data-demo-form>
              <div className="wf-form-row">
                <label><span>Ime in priimek</span><input name="name" autoComplete="name" required /></label>
                <label><span>E-pošta</span><input name="email" type="email" autoComplete="email" required /></label>
              </div>
              <label><span>{presentation.key === 'appointment' ? 'Želeni termin in storitev' : presentation.key === 'rapid_service' ? 'Lokacija in opis situacije' : 'Kako vam lahko pomagamo?'}</span><textarea name="message" rows={4} required /></label>
              <label className="wf-consent"><input type="checkbox" required /><span>Strinjam se, da se podatki uporabijo za odgovor na povpraševanje.</span></label>
              <button className="wf-button wf-button-primary" type="submit">{content.cta.label}<DemoIcon name="arrow" /></button>
              <p className="wf-form-message" data-demo-form-message tabIndex={-1} hidden>To je demo obrazec. V izvoženi WordPress temi ga zamenja Forminator ali izbrani booking vtičnik.</p>
            </form>
          ) : (
            <div className="wf-direct-card">
              <p>Za varen in zanesljiv kontakt uporabite preverjene podatke podjetja. Kontaktni obrazec je na voljo v WordPress izvozu s Forminator integracijo.</p>
              <div className="wf-direct-actions">
                {contact.emailHref ? <a className="wf-button wf-button-primary" href={contact.emailHref}><DemoIcon name="mail" />{content.cta.label}</a> : null}
                {contact.phoneHref ? <a className="wf-button wf-button-light" href={contact.phoneHref}><DemoIcon name="call" />Pokličite</a> : null}
              </div>
              {!contact.emailHref && !contact.phoneHref ? <p className="wf-form-message">Kontaktni podatki še niso bili potrjeni.</p> : null}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Footer({ data, contact }: { data: PublicSite; contact: ContactData }) {
  const presentation = getExperiencePresentation(data.company.niche);
  return <footer className="wf-footer"><div className="wf-container"><div className="wf-footer-top"><a className="wf-brand" href="#vrh"><span className="wf-brand-mark">{contact.name.slice(0, 1).toUpperCase()}</span><span className="wf-brand-copy"><strong>{contact.name}</strong><small>{presentation.label}</small></span></a><p>Jasna spletna predstavitev, prilagojena načinu, kako stranke dejansko vzpostavijo stik.</p><nav>{presentation.navigation.slice(0, 3).map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav></div><div className="wf-footer-bottom"><span>© <span data-current-year>{new Date().getFullYear()}</span> {contact.name}</span><span>{contact.location || 'Slovenija'}</span></div></div></footer>;
}

export function WebsiteDemo({ data, demo = true }: Props) {
  const contact = contactData(data);
  const presentation = getExperiencePresentation(data.company.niche);
  return (
    <div className={`wf-site wf-theme-${data.site.theme} wf-experience-${presentation.key}`} data-wf-site>
      <DemoInteractions />
      {demo ? <div className="wf-demo-notice"><strong>Konceptna demo stran</strong><span>To ni uradna spletna stran podjetja. Vsebino, storitve in integracije mora podjetje pred objavo potrditi.</span></div> : null}
      <Header data={data} contact={contact} />
      <main><Hero data={data} contact={contact} /><Services data={data} /><ExperienceModule data={data} contact={contact} /><About data={data} /><Faq data={data} /><Contact data={data} contact={contact} demo={demo} /></main>
      <Footer data={data} contact={contact} />
      {contact.phoneHref ? <a className="wf-mobile-call" href={contact.phoneHref}><DemoIcon name="call" /><span>Pokličite</span></a> : <a className="wf-mobile-call" href="#kontakt"><DemoIcon name="mail" /><span>Kontakt</span></a>}
    </div>
  );
}
