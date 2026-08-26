import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/badge';
import { CompanyForm } from '@/components/company-form';
import { ConfirmSubmitButton } from '@/components/confirm-submit-button';
import { SubmitButton } from '@/components/submit-button';
import { ApiError, getCompanyData, getMetadataData } from '@/lib/api';
import {
  classificationModeLabels,
  companyStatusLabels,
  nicheLabels,
  providerLabels,
  siteStatusLabels,
  themeSelectionLabels,
} from '@/lib/labels';
import {
  deleteCompanyAction,
  generateSiteAction,
  updateCompanyAction,
} from '../../actions';

export const dynamic = 'force-dynamic';

type Params = Promise<{ id: string }>;

function statusTone(status: string): 'neutral' | 'success' | 'danger' | 'warning' | 'info' {
  if (status === 'WON') return 'success';
  if (status === 'LOST') return 'danger';
  if (status === 'CONTENT_READY' || status === 'READY_FOR_OUTREACH') return 'info';
  if (status === 'CONTACTED') return 'warning';
  return 'neutral';
}

export default async function CompanyDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  let data;

  try {
    data = await getCompanyData(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const metadata = await getMetadataData();
  const updateAction = updateCompanyAction.bind(null, data.company.id);
  const generateAction = generateSiteAction.bind(null, data.company.id);
  const deleteAction = deleteCompanyAction.bind(null, data.company.id);

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <Link className="back-link" href="/admin/companies">← Nazaj na podjetja</Link>
          <div className="title-row">
            <h1>{data.company.displayName ?? data.company.legalName}</h1>
            <Badge tone={statusTone(data.company.status)}>{companyStatusLabels[data.company.status]}</Badge>
            {!data.company.sourceActive ? <Badge tone="warning">Neaktiven v viru</Badge> : null}
          </div>
          <p>{data.company.legalName}</p>
        </div>
        {data.site ? (
          <div className="header-actions">
            <Link className="button button-secondary" href={`/admin/sites/${data.site.id}`}>Uredi vsebino</Link>
            <Link className="button button-primary" href={`/demo/${data.site.slug}`} target="_blank">Odpri demo</Link>
          </div>
        ) : null}
      </header>

      <section className="split-grid">
        <article className="card generation-card">
          <p className="eyebrow">Generator</p>
          <h2>{data.site ? 'Ponovno generiraj vsebino' : 'Pripravi demo stran'}</h2>
          <p>
            Sistem pred generiranjem določi nišo. Hibridni način najprej uporabi lokalna pravila in AI samo,
            kadar naziv ni dovolj poveden.
          </p>

          <form action={generateAction} className="generation-form">
            <label className="field compact-field">
              <span>Ponudnik vsebine</span>
              <select name="provider" defaultValue={data.site?.provider ?? 'mock'}>
                {metadata.providers.map((provider) => <option key={provider} value={provider}>{providerLabels[provider]}</option>)}
              </select>
            </label>
            <label className="field compact-field">
              <span>Klasifikator niše</span>
              <select name="classificationMode" defaultValue="hybrid">
                {metadata.classificationModes.map((mode) => <option key={mode} value={mode}>{classificationModeLabels[mode]}</option>)}
              </select>
            </label>
            <label className="field compact-field">
              <span>Tema</span>
              <select name="theme" defaultValue={data.site?.theme ?? 'auto'}>
                {metadata.themeSelections.map((theme) => <option key={theme} value={theme}>{themeSelectionLabels[theme]}</option>)}
              </select>
            </label>
            <SubmitButton pendingText="Generiram ...">{data.site ? 'Ponovno generiraj' : 'Generiraj demo'}</SubmitButton>
          </form>

          <div className="classification-summary">
            <div><span>Trenutna niša</span><strong>{nicheLabels[data.company.niche]}</strong></div>
            <div><span>Vir klasifikacije</span><strong>{data.company.nicheSource}</strong></div>
            <div><span>Zaupanje</span><strong>{Math.round(data.company.nicheConfidence * 100)}%</strong></div>
          </div>
          {data.company.nicheReason ? <p className="classification-reason">{data.company.nicheReason}</p> : null}

          {data.site ? (
            <div className="site-summary">
              <div><span>Status strani</span><strong>{siteStatusLabels[data.site.status]}</strong></div>
              <div><span>URL</span><strong>/demo/{data.site.slug}</strong></div>
              <div><span>Zadnji model</span><strong>{data.site.model ?? '—'}</strong></div>
            </div>
          ) : null}
        </article>

        <article className="card registry-card">
          <p className="eyebrow">Podatki registra</p>
          <h2>{data.company.source === 'opsi_prs' ? 'Uvoženo iz OPSI PRS' : 'Ročno ali testno podjetje'}</h2>
          <dl className="detail-list">
            <div><dt>Matična številka</dt><dd>{data.company.registrationNumber ?? '—'}</dd></div>
            <div><dt>HSEID</dt><dd>{data.company.hseid ?? '—'}</dd></div>
            <div><dt>Pravna oblika</dt><dd>{data.company.organizationForm ?? '—'}</dd></div>
            <div><dt>Registrski organ</dt><dd>{data.company.registrationAuthority ?? '—'}</dd></div>
            <div><dt>Naselje / pošta</dt><dd>{[data.company.settlement, data.company.postOffice].filter(Boolean).join(' · ') || '—'}</dd></div>
            <div><dt>Vrsta zapisa</dt><dd>{data.company.isBranch ? 'Podružnica ali del subjekta' : 'Poslovni subjekt'}</dd></div>
            <div><dt>Zadnjič v viru</dt><dd>{data.company.sourceLastSeenAt ? new Intl.DateTimeFormat('sl-SI', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(data.company.sourceLastSeenAt)) : '—'}</dd></div>
          </dl>
        </article>
      </section>

      <section className="card safety-card">
        <div className="section-heading">
          <div><p className="eyebrow">Varnost vsebine</p><h2>Register potrjuje identiteto in naslov, ne storitev</h2></div>
        </div>
        <p>
          Demo stran je označena kot neuradni koncept in ima nastavljen <code>noindex</code>. AI ne sme
          izmišljati referenc, certifikatov, cen, telefona, e-pošte, odpiralnega časa ali let izkušenj.
        </p>
      </section>

      <section>
        <div className="section-heading outside-card"><div><p className="eyebrow">Osnovni podatki</p><h2>Uredi podjetje in prodajni status</h2></div></div>
        <CompanyForm action={updateAction} metadata={metadata} company={data.company} submitLabel="Shrani spremembe" />
      </section>

      <section className="card">
        <div className="section-heading">
          <div><p className="eyebrow">Revizijska sled</p><h2>Zgodovina generiranj</h2></div>
          <span className="muted">{data.generations.length} zapisov</span>
        </div>

        {data.generations.length === 0 ? (
          <div className="empty-state compact-empty"><p>Vsebina za to podjetje še ni bila generirana.</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Čas</th><th>Ponudnik / model</th><th>Status</th><th>Tokeni</th><th>Ocenjeni strošek</th></tr></thead>
              <tbody>
                {data.generations.map((generation) => (
                  <tr key={generation.id}>
                    <td>{new Intl.DateTimeFormat('sl-SI', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(generation.createdAt))}</td>
                    <td>{providerLabels[generation.provider]}<small>{generation.model}</small></td>
                    <td>
                      <Badge tone={generation.status === 'SUCCEEDED' ? 'success' : generation.status === 'FAILED' ? 'danger' : 'warning'}>{generation.status}</Badge>
                      {generation.errorMessage ? <small>{generation.errorMessage}</small> : null}
                    </td>
                    <td>{generation.inputTokens + generation.outputTokens}</td>
                    <td>${generation.estimatedCostUsd.toFixed(8)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="danger-zone">
        <div><h2>Izbriši podjetje</h2><p>Izbris odstrani tudi povezano demo stran in zgodovino generiranj.</p></div>
        <form action={deleteAction}>
          <ConfirmSubmitButton message="Res želiš trajno izbrisati podjetje, demo stran in zgodovino generiranj?" pendingText="Brišem ...">Izbriši podjetje</ConfirmSubmitButton>
        </form>
      </section>
    </div>
  );
}
