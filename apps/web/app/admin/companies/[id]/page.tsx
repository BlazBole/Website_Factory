import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/badge';
import { CompanyForm } from '@/components/company-form';
import { ConfirmSubmitButton } from '@/components/confirm-submit-button';
import { SubmitButton } from '@/components/submit-button';
import { ApiError, getCompanyData, getMetadataData } from '@/lib/api';
import {
  companyStatusLabels,
  providerLabels,
  siteStatusLabels,
  themeLabels,
} from '@/lib/labels';
import {
  deleteCompanyAction,
  generateSiteAction,
  updateCompanyAction,
} from '../../actions';

export const dynamic = 'force-dynamic';

type Params = Promise<{ id: string }>;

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
            <Badge tone={data.company.status === 'CONTENT_READY' ? 'info' : 'neutral'}>
              {companyStatusLabels[data.company.status]}
            </Badge>
          </div>
          <p>{data.company.legalName}</p>
        </div>
        {data.site ? (
          <div className="header-actions">
            <Link className="button button-secondary" href={`/admin/sites/${data.site.id}`}>
              Uredi vsebino
            </Link>
            <Link className="button button-primary" href={`/demo/${data.site.slug}`} target="_blank">
              Odpri demo
            </Link>
          </div>
        ) : null}
      </header>

      <section className="split-grid">
        <article className="card generation-card">
          <p className="eyebrow">Generator</p>
          <h2>{data.site ? 'Ponovno generiraj vsebino' : 'Pripravi demo stran'}</h2>
          <p>
            Mock ponudnik je brezplačen in determinističen. OpenAI uporabiš šele, ko v okolje dodaš ključ.
          </p>

          <form action={generateAction} className="inline-form stacked-mobile">
            <label className="field compact-field">
              <span>Ponudnik vsebine</span>
              <select name="provider" defaultValue={data.site?.provider ?? 'mock'}>
                {metadata.providers.map((provider) => (
                  <option key={provider} value={provider}>
                    {providerLabels[provider]}
                  </option>
                ))}
              </select>
            </label>
            <label className="field compact-field">
              <span>Tema</span>
              <select name="theme" defaultValue={data.site?.theme ?? 'slate'}>
                {metadata.themes.map((theme) => (
                  <option key={theme} value={theme}>
                    {themeLabels[theme]}
                  </option>
                ))}
              </select>
            </label>
            <SubmitButton pendingText="Generiram ...">
              {data.site ? 'Ponovno generiraj' : 'Generiraj demo'}
            </SubmitButton>
          </form>

          {data.site ? (
            <div className="site-summary">
              <div>
                <span>Status strani</span>
                <strong>{siteStatusLabels[data.site.status]}</strong>
              </div>
              <div>
                <span>URL</span>
                <strong>/demo/{data.site.slug}</strong>
              </div>
              <div>
                <span>Zadnji model</span>
                <strong>{data.site.model ?? '—'}</strong>
              </div>
            </div>
          ) : null}
        </article>

        <article className="card safety-card">
          <p className="eyebrow">Varnost vsebine</p>
          <h2>Pred objavo je potreben pregled</h2>
          <p>
            Demo stran je označena kot neuradni koncept in ima nastavljeno navodilo noindex. Sistem ne sme samodejno
            izmišljati referenc, certifikatov, cen ali let izkušenj.
          </p>
          <ul className="check-list">
            <li>Preveri storitve in kontaktne podatke.</li>
            <li>Pridobi potrditev podjetja pred produkcijsko objavo.</li>
            <li>Kontaktiranje podjetij vodi ločeno in skladno s pravili trženja.</li>
          </ul>
        </article>
      </section>

      <section>
        <div className="section-heading outside-card">
          <div>
            <p className="eyebrow">Osnovni podatki</p>
            <h2>Uredi podjetje</h2>
          </div>
        </div>
        <CompanyForm
          action={updateAction}
          metadata={metadata}
          company={data.company}
          submitLabel="Shrani spremembe"
        />
      </section>

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Revizijska sled</p>
            <h2>Zgodovina generiranj</h2>
          </div>
          <span className="muted">{data.generations.length} zapisov</span>
        </div>

        {data.generations.length === 0 ? (
          <div className="empty-state compact-empty">
            <p>Vsebina za to podjetje še ni bila generirana.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Čas</th>
                  <th>Ponudnik / model</th>
                  <th>Status</th>
                  <th>Tokeni</th>
                  <th>Ocenjeni strošek</th>
                </tr>
              </thead>
              <tbody>
                {data.generations.map((generation) => (
                  <tr key={generation.id}>
                    <td>{new Intl.DateTimeFormat('sl-SI', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(generation.createdAt))}</td>
                    <td>
                      {providerLabels[generation.provider]}
                      <small>{generation.model}</small>
                    </td>
                    <td>
                      <Badge
                        tone={
                          generation.status === 'SUCCEEDED'
                            ? 'success'
                            : generation.status === 'FAILED'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {generation.status}
                      </Badge>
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
        <div>
          <h2>Izbriši podjetje</h2>
          <p>Izbris odstrani tudi povezano demo stran in zgodovino generiranj.</p>
        </div>
        <form action={deleteAction}>
          <ConfirmSubmitButton
            message="Res želiš trajno izbrisati podjetje, demo stran in zgodovino generiranj?"
            pendingText="Brišem ..."
          >
            Izbriši podjetje
          </ConfirmSubmitButton>
        </form>
      </section>
    </div>
  );
}
