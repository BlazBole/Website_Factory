import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/badge';
import { SubmitButton } from '@/components/submit-button';
import { ApiError, getMetadataData, getSiteData } from '@/lib/api';
import { providerLabels, siteStatusLabels, themeLabels } from '@/lib/labels';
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

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <Link className="back-link" href="/admin/sites">← Nazaj na demo strani</Link>
          <div className="title-row">
            <h1>{data.company.displayName ?? data.company.legalName}</h1>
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
            <div><dt>Tema</dt><dd>{themeLabels[data.site.theme]}</dd></div>
            <div><dt>Ponudnik</dt><dd>{data.site.provider ? providerLabels[data.site.provider] : '—'}</dd></div>
            <div><dt>Model</dt><dd>{data.site.model ?? '—'}</dd></div>
            <div><dt>Generirano</dt><dd>{data.site.generatedAt ? new Intl.DateTimeFormat('sl-SI', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(data.site.generatedAt)) : '—'}</dd></div>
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
