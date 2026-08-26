import { resolveWebsiteExperience } from '@website-factory/contracts';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/badge';
import { SubmitButton } from '@/components/submit-button';
import { ApiError, getMetadataData, getSiteData } from '@/lib/api';
import { providerLabels, siteStatusLabels, themeLabels, websiteExperienceLabels } from '@/lib/labels';
import {
  publishSiteAction,
  unpublishSiteAction,
  updateSiteAction,
} from '../../actions';

export const dynamic = 'force-dynamic';

type Params = Promise<{ id: string }>;

export default async function SiteDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  let data;

  try {
    data = await getSiteData(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const metadata = await getMetadataData();
  const updateAction = updateSiteAction.bind(null, data.site.id, data.site.slug);
  const publishAction = publishSiteAction.bind(null, data.site.id, data.site.slug);
  const unpublishAction = unpublishSiteAction.bind(null, data.site.id, data.site.slug);
  const companyName = data.company.displayName ?? data.company.legalName;
  const websiteExperience = resolveWebsiteExperience(data.company.niche);

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <Link className="back-link" href="/admin/sites">← Nazaj na demo strani</Link>
          <div className="title-row">
            <h1>{companyName}</h1>
            <Badge tone={data.site.status === 'PUBLISHED' ? 'success' : 'info'}>
              {siteStatusLabels[data.site.status]}
            </Badge>
          </div>
          <p>/demo/{data.site.slug}</p>
        </div>
        <div className="header-actions">
          <Link className="button button-secondary" href={`/admin/companies/${data.company.id}`}>
            Podjetje
          </Link>
          <Link className="button button-primary" href={`/demo/${data.site.slug}`} target="_blank">
            Odpri demo
          </Link>
        </div>
      </header>

      <section className="split-grid">
        <article className="card">
          <p className="eyebrow">Metapodatki</p>
          <h2>Stanje generacije</h2>
          <dl className="detail-list">
            <div><dt>Dizajn</dt><dd>{themeLabels[data.site.theme]}</dd></div>
            <div><dt>Namenska predloga</dt><dd>{websiteExperienceLabels[websiteExperience]}</dd></div>
            <div><dt>Ponudnik</dt><dd>{data.site.provider ? providerLabels[data.site.provider] : '—'}</dd></div>
            <div><dt>Model</dt><dd>{data.site.model ?? '—'}</dd></div>
            <div>
              <dt>Generirano</dt>
              <dd>
                {data.site.generatedAt
                  ? new Intl.DateTimeFormat('sl-SI', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(data.site.generatedAt))
                  : '—'}
              </dd>
            </div>
          </dl>
        </article>

        <article className="card">
          <p className="eyebrow">Objava</p>
          <h2>Upravljanje statusa</h2>
          <p>GENERATED je dostopen kot demo z noindex oznako. PUBLISHED označuje, da je vsebino pregledal skrbnik.</p>
          <div className="button-row">
            {data.site.status === 'PUBLISHED' ? (
              <form action={unpublishAction}>
                <SubmitButton variant="secondary" pendingText="Umakujem ...">Umakni objavo</SubmitButton>
              </form>
            ) : (
              <form action={publishAction}>
                <SubmitButton pendingText="Objavljam ...">Označi kot objavljeno</SubmitButton>
              </form>
            )}
          </div>
        </article>
      </section>

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">WordPress tema</p>
            <h2>Generiraj namestljiv WordPress theme ZIP</h2>
          </div>
          <span className="muted">Isti WebsiteContent, samodejno izbrana namenska predloga, urejanje besedil, Forminator in booking integracije.</span>
        </div>
        <p>
          Paket vsebuje pravo klasično WordPress temo z datotekami <code>functions.php</code>, <code>front-page.php</code>,
          <code>style.css</code>, Customizer nastavitvami, osnovnim SEO fallbackom in pripravljeno Forminator sekcijo.
          Stranka lahko besedila spreminja v <strong>Videz → Prilagodi → Website Factory – vsebina</strong>.
        </p>

        {data.site.status === 'PUBLISHED' ? (
          <form action={`/admin/sites/${data.site.id}/wordpress-export`} method="get" className="generation-form">
            <label className="field compact-field">
              <span>Ime WordPress teme</span>
              <input
                name="themeName"
                maxLength={80}
                defaultValue={`${companyName} – Website Factory`}
                placeholder="Ime podjetja – Website Factory"
              />
            </label>
            <label className="field compact-field">
              <span>Forminator ID kontaktnega obrazca (neobvezno)</span>
              <input name="forminatorId" type="number" min="0" step="1" placeholder="npr. 123" />
              <small>Glavni kontaktni obrazec. ID lahko nastavite tudi pozneje v WordPress Customizerju.</small>
            </label>
            <label className="field compact-field">
              <span>Način rezervacij / terminov</span>
              <select name="bookingMode" defaultValue="auto">
                <option value="auto">Samodejno – uporabi prvo razpoložljivo integracijo</option>
                <option value="forminator">Forminator booking obrazec</option>
                <option value="external">Zunanja booking povezava</option>
                <option value="shortcode">Shortcode booking vtičnika</option>
              </select>
            </label>
            <label className="field compact-field">
              <span>Forminator ID za rezervacije (neobvezno)</span>
              <input name="bookingForminatorId" type="number" min="0" step="1" placeholder="npr. 456" />
            </label>
            <label className="field compact-field">
              <span>Zunanja booking povezava (neobvezno)</span>
              <input name="bookingUrl" type="url" placeholder="https://booking.example.com/podjetje" />
            </label>
            <label className="field compact-field">
              <span>Booking shortcode (neobvezno)</span>
              <textarea name="bookingShortcode" rows={2} maxLength={500} placeholder='npr. [ameliastepbooking service=1]' />
              <small>Vnesite samo shortcode zaupanja vrednega, nameščenega WordPress vtičnika.</small>
            </label>
            <button className="button button-primary" type="submit">Prenesi WordPress theme ZIP</button>
          </form>
        ) : (
          <div className="notice notice-warning">
            Najprej preglej vsebino in klikni <strong>Označi kot objavljeno</strong>. WordPress export je namenoma blokiran
            za nepreverjene demo strani.
          </div>
        )}

        <div className="notice" style={{ marginTop: 18 }}>
          <strong>Po namestitvi:</strong> v WordPressu namesti najnovejši Forminator, ustvari kontaktni obrazec, nastavi
          obvestila in zaščito pred neželeno pošto ter njegov številčni ID vnesi pod Kontakt in Forminator. Tema v ZIP-u
          ne vključuje vtičnika, ker se mora Forminator posodabljati ločeno.
        </div>
      </section>

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Statični produkcijski paket</p>
            <h2>Izvozi isto stran kot samostojen HTML/CSS/JS ZIP</h2>
          </div>
          <span className="muted">Za cPanel, DirectAdmin, FTP/SFTP, Nginx, Apache ali drug statični hosting.</span>
        </div>
        <p>
          Export uporabi isti WebsiteContent, isto temo in isti vizualni template kot demo, odstrani demo opozorilo in
          pripravi produkcijske datoteke. Node.js na strankinem hostingu ni potreben.
        </p>
        {data.site.status === 'PUBLISHED' ? (
          <form action={`/admin/sites/${data.site.id}/export`} method="get" className="generation-form">
            <label className="field compact-field">
              <span>Domena stranke (priporočeno)</span>
              <input name="domain" placeholder="https://www.podjetje.si" inputMode="url" />
            </label>
            <button className="button button-secondary" type="submit">Prenesi static production ZIP</button>
          </form>
        ) : (
          <div className="notice notice-warning">
            Najprej preglej vsebino in klikni <strong>Označi kot objavljeno</strong>. Produkcijski export je namenoma
            blokiran za nepreverjene demo strani.
          </div>
        )}
        <p className="muted" style={{ marginTop: 16 }}>
          ZIP vsebuje index.html, assets/styles.css, assets/site.js, robots.txt, .htaccess, site.json, navodila za
          deployment in ob vneseni domeni tudi sitemap.xml + canonical URL.
        </p>
      </section>

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Strukturirana vsebina</p>
            <h2>Uredi JSON in temo</h2>
          </div>
          <span className="muted">Spremembe se validirajo z isto Zod shemo kot AI odgovor.</span>
        </div>

        {data.site.content ? (
          <form action={updateAction} className="editor-form">
            <label className="field editor-theme">
              <span>Tema</span>
              <select name="theme" defaultValue={data.site.theme}>
                {metadata.themes.map((theme) => (
                  <option key={theme} value={theme}>{themeLabels[theme]}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>WebsiteContent JSON</span>
              <textarea
                className="code-editor"
                name="contentJson"
                rows={34}
                spellCheck={false}
                defaultValue={JSON.stringify(data.site.content, null, 2)}
              />
            </label>
            <div className="form-actions">
              <SubmitButton pendingText="Validiram in shranjujem ...">Shrani vsebino</SubmitButton>
            </div>
          </form>
        ) : (
          <div className="empty-state">
            <p>Stran nima vsebine. Vrni se na podjetje in zaženi generator.</p>
          </div>
        )}
      </section>
    </div>
  );
}
