import {
  companyStatusSchema,
  nicheSchema,
  type CompanyStatus,
  type Niche,
} from '@website-factory/contracts';
import Link from 'next/link';
import { Badge } from '@/components/badge';
import { SelectAllCheckbox } from '@/components/select-all-checkbox';
import { getCompaniesData, getMetadataData } from '@/lib/api';
import {
  classificationModeLabels,
  companyStatusLabels,
  nicheLabels,
  providerLabels,
  siteStatusLabels,
  themeSelectionLabels,
} from '@/lib/labels';
import {
  bulkCompanyStatusAction,
  startFilteredDemoJobAction,
  startSelectedDemoJobAction,
} from '../actions';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type Filters = {
  search?: string;
  status?: CompanyStatus;
  niche?: Niche;
  source?: string;
  city?: string;
  organizationForm?: string;
  sourceActive?: boolean;
  isBranch?: boolean;
  onlyWithoutSite?: boolean;
};

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseBoolean(value: string | undefined): boolean | undefined {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

function pageUrl(page: number, filters: Filters): string {
  const params = new URLSearchParams({ page: String(page) });
  if (filters.search) params.set('search', filters.search);
  if (filters.status) params.set('status', filters.status);
  if (filters.niche) params.set('niche', filters.niche);
  if (filters.source) params.set('source', filters.source);
  if (filters.city) params.set('city', filters.city);
  if (filters.organizationForm) params.set('organizationForm', filters.organizationForm);
  if (filters.sourceActive !== undefined) params.set('sourceActive', String(filters.sourceActive));
  if (filters.isBranch !== undefined) params.set('isBranch', String(filters.isBranch));
  if (filters.onlyWithoutSite !== undefined) params.set('onlyWithoutSite', String(filters.onlyWithoutSite));
  return `/admin/companies?${params.toString()}`;
}

function statusTone(status: CompanyStatus): 'neutral' | 'success' | 'danger' | 'warning' | 'info' {
  if (status === 'WON') return 'success';
  if (status === 'LOST') return 'danger';
  if (status === 'CONTENT_READY' || status === 'READY_FOR_OUTREACH') return 'info';
  if (status === 'CONTACTED') return 'warning';
  return 'neutral';
}

export default async function CompaniesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = single(params.search)?.trim() || undefined;
  const statusResult = companyStatusSchema.safeParse(single(params.status));
  const nicheResult = nicheSchema.safeParse(single(params.niche));
  const rawPage = Number(single(params.page) ?? 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const status = statusResult.success ? statusResult.data : undefined;
  const niche = nicheResult.success ? nicheResult.data : undefined;
  const source = single(params.source)?.trim() || undefined;
  const city = single(params.city)?.trim() || undefined;
  const organizationForm = single(params.organizationForm)?.trim() || undefined;
  const sourceActive = parseBoolean(single(params.sourceActive));
  const isBranch = parseBoolean(single(params.isBranch));
  const onlyWithoutSite = parseBoolean(single(params.onlyWithoutSite));

  const filters: Filters = {
    ...(search ? { search } : {}),
    ...(status ? { status } : {}),
    ...(niche ? { niche } : {}),
    ...(source ? { source } : {}),
    ...(city ? { city } : {}),
    ...(organizationForm ? { organizationForm } : {}),
    ...(sourceActive !== undefined ? { sourceActive } : {}),
    ...(isBranch !== undefined ? { isBranch } : {}),
    ...(onlyWithoutSite !== undefined ? { onlyWithoutSite } : {}),
  };

  const [result, metadata] = await Promise.all([
    getCompaniesData({ page, limit: 50, ...filters }),
    getMetadataData(),
  ]);

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Register, leadi in stranke</p>
          <h1>Podjetja</h1>
          <p>
            Filtriraj lokalni PRS register, označi podjetja in zaženi vztrajno batch generiranje demo strani.
          </p>
        </div>
        <div className="header-actions">
          <Link className="button button-secondary" href="/admin/registry">OPSI sinhronizacija</Link>
          <Link className="button button-primary" href="/admin/companies/new">Dodaj ročno</Link>
        </div>
      </header>

      <form className="card filters registry-filters" method="get">
        <label className="field filter-search">
          <span>Iskanje</span>
          <input name="search" defaultValue={search ?? ''} placeholder="Naziv, kraj ali matična številka ..." />
        </label>
        <label className="field">
          <span>Vir</span>
          <select name="source" defaultValue={source ?? ''}>
            <option value="">Vsi viri</option>
            <option value="opsi_prs">OPSI PRS</option>
            <option value="manual">Ročni vnosi</option>
            <option value="seed">Testni vnosi</option>
          </select>
        </label>
        <label className="field">
          <span>Status</span>
          <select name="status" defaultValue={status ?? ''}>
            <option value="">Vsi statusi</option>
            {metadata.companyStatuses.map((item) => <option key={item} value={item}>{companyStatusLabels[item]}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Niša</span>
          <select name="niche" defaultValue={niche ?? ''}>
            <option value="">Vse niše</option>
            {metadata.niches.map((item) => <option key={item} value={item}>{nicheLabels[item]}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Kraj</span>
          <input name="city" defaultValue={city ?? ''} placeholder="npr. Kranj" />
        </label>
        <label className="field">
          <span>Pravna oblika</span>
          <input name="organizationForm" defaultValue={organizationForm ?? ''} placeholder="npr. Samostojni podjetnik" />
        </label>
        <label className="field">
          <span>Aktivnost vira</span>
          <select name="sourceActive" defaultValue={sourceActive === undefined ? '' : String(sourceActive)}>
            <option value="">Vsi</option>
            <option value="true">Aktivni</option>
            <option value="false">Neaktivni</option>
          </select>
        </label>
        <label className="field">
          <span>Podružnice</span>
          <select name="isBranch" defaultValue={isBranch === undefined ? '' : String(isBranch)}>
            <option value="">Vsi</option>
            <option value="false">Brez podružnic</option>
            <option value="true">Samo podružnice</option>
          </select>
        </label>
        <label className="field">
          <span>Demo stran</span>
          <select name="onlyWithoutSite" defaultValue={onlyWithoutSite === undefined ? '' : String(onlyWithoutSite)}>
            <option value="">Vsi</option>
            <option value="true">Samo brez demo strani</option>
            <option value="false">Vsi, tudi z demo stranjo</option>
          </select>
        </label>
        <div className="filter-actions">
          <Link className="button button-secondary" href="/admin/companies">Počisti</Link>
          <button className="button button-primary" type="submit">Filtriraj</button>
        </div>
      </form>

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Rezultati</p>
            <h2>{new Intl.NumberFormat('sl-SI').format(result.total)} podjetij</h2>
          </div>
          <span className="muted">Stran {result.page} od {Math.max(result.totalPages, 1)} · 50 na stran</span>
        </div>

        {result.items.length === 0 ? (
          <div className="empty-state"><h3>Ni zadetkov</h3><p>Spremeni filtre ali najprej sinhroniziraj OPSI register.</p></div>
        ) : (
          <form id="selected-companies-form" action={startSelectedDemoJobAction}>
            <div className="selection-toolbar">
              <div className="selection-group">
                <strong>Označena podjetja</strong>
                <span className="muted">Izbor velja za trenutno stran.</span>
              </div>
              <label className="field compact-field">
                <span>Status</span>
                <select name="bulkStatus" defaultValue="QUALIFIED">
                  {metadata.companyStatuses.map((item) => <option key={item} value={item}>{companyStatusLabels[item]}</option>)}
                </select>
              </label>
              <button className="button button-secondary" formAction={bulkCompanyStatusAction} type="submit">Nastavi status</button>
              <label className="field compact-field">
                <span>Vsebina</span>
                <select name="provider" defaultValue="mock">
                  {metadata.providers.map((item) => <option key={item} value={item}>{providerLabels[item]}</option>)}
                </select>
              </label>
              <label className="field compact-field">
                <span>Klasifikacija</span>
                <select name="classificationMode" defaultValue="hybrid">
                  {metadata.classificationModes.map((item) => <option key={item} value={item}>{classificationModeLabels[item]}</option>)}
                </select>
              </label>
              <label className="field compact-field">
                <span>Tema</span>
                <select name="theme" defaultValue="auto">
                  {metadata.themeSelections.map((item) => <option key={item} value={item}>{themeSelectionLabels[item]}</option>)}
                </select>
              </label>
              <label className="check-field compact-check"><input name="regenerateExisting" type="checkbox" /> Regeneriraj obstoječe</label>
              <button className="button button-primary" type="submit">Generiraj označene</button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th className="checkbox-column"><SelectAllCheckbox fieldName="companyId" formId="selected-companies-form" /></th>
                    <th>Podjetje</th>
                    <th>Register</th>
                    <th>Niša</th>
                    <th>Status</th>
                    <th>Demo</th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map(({ company, site }) => (
                    <tr key={company.id}>
                      <td className="checkbox-column"><input className="table-checkbox" name="companyId" type="checkbox" value={company.id} aria-label={`Izberi ${company.displayName ?? company.legalName}`} /></td>
                      <td>
                        <Link className="table-link" href={`/admin/companies/${company.id}`}>{company.displayName ?? company.legalName}</Link>
                        <small>{company.addressLine1 ?? company.city ?? company.legalName}</small>
                      </td>
                      <td>
                        {company.registrationNumber ?? '—'}
                        <small>{company.organizationForm ?? company.source}</small>
                      </td>
                      <td>
                        {nicheLabels[company.niche]}
                        <small>{company.nicheSource} · {Math.round(company.nicheConfidence * 100)}%</small>
                      </td>
                      <td>
                        <Badge tone={statusTone(company.status)}>{companyStatusLabels[company.status]}</Badge>
                        {!company.sourceActive ? <small>Neaktiven v viru</small> : company.isBranch ? <small>Podružnica / del</small> : null}
                      </td>
                      <td>
                        {site ? (
                          <>
                            <Link className="text-link" href={`/demo/${site.slug}`} target="_blank">Odpri demo</Link>
                            <small>{siteStatusLabels[site.status]} · {site.provider ? providerLabels[site.provider] : '—'}</small>
                          </>
                        ) : <span className="muted">Brez demo strani</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </form>
        )}

        {result.totalPages > 1 ? (
          <nav className="pagination" aria-label="Strani rezultatov">
            {page > 1 ? <Link className="button button-secondary" href={pageUrl(page - 1, filters)}>Nazaj</Link> : <span />}
            {page < result.totalPages ? <Link className="button button-secondary" href={pageUrl(page + 1, filters)}>Naprej</Link> : null}
          </nav>
        ) : null}
      </section>

      <section className="card batch-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Celoten filtriran izbor</p>
            <h2>Ustvari batch opravilo</h2>
            <p className="muted">Izbor se materializira v bazi, zato ostane stabilen tudi, če pozneje spremeniš filtre.</p>
          </div>
          <Link className="text-link" href="/admin/generation-jobs">Zgodovina opravil →</Link>
        </div>

        <form action={startFilteredDemoJobAction} className="batch-form">
          <label className="field">
            <span>Obseg izbora</span>
            <select name="selectionMode" defaultValue="FILTERED">
              <option value="FILTERED">Trenutni filtrirani rezultat</option>
              <option value="ALL">Vsa aktivna OPSI podjetja</option>
            </select>
          </label>
          <input name="filterSearch" type="hidden" value={search ?? ''} />
          <input name="filterStatus" type="hidden" value={status ?? ''} />
          <input name="filterNiche" type="hidden" value={niche ?? ''} />
          <input name="filterSource" type="hidden" value={source ?? ''} />
          <input name="filterCity" type="hidden" value={city ?? ''} />
          <input name="filterOrganizationForm" type="hidden" value={organizationForm ?? ''} />

          <label className="field">
            <span>Največ podjetij</span>
            <input name="maxCompanies" type="number" min="1" max="300000" defaultValue="50" />
            <small>Pusti prazno samo za namensko generiranje vseh filtriranih podjetij.</small>
          </label>
          <label className="field">
            <span>Ponudnik vsebine</span>
            <select name="provider" defaultValue="mock">
              {metadata.providers.map((item) => <option key={item} value={item}>{providerLabels[item]}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Klasifikator niše</span>
            <select name="classificationMode" defaultValue="hybrid">
              {metadata.classificationModes.map((item) => <option key={item} value={item}>{classificationModeLabels[item]}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Tema</span>
            <select name="theme" defaultValue="auto">
              {metadata.themeSelections.map((item) => <option key={item} value={item}>{themeSelectionLabels[item]}</option>)}
            </select>
          </label>
          <div className="batch-checks">
            <label className="check-field"><input name="sourceActiveOnly" type="checkbox" defaultChecked /> Samo aktivni zapisi</label>
            <label className="check-field"><input name="excludeBranches" type="checkbox" defaultChecked /> Izloči podružnice</label>
            <label className="check-field"><input name="onlyWithoutSite" type="checkbox" defaultChecked /> Samo brez demo strani</label>
            <label className="check-field"><input name="regenerateExisting" type="checkbox" /> Dovoli regeneracijo</label>
          </div>
          <label className="field confirmation-field">
            <span>Potrditev za neomejen izbor</span>
            <input name="confirmation" placeholder="GENERIRAJ VSE" />
            <small>Potrebno samo, če pustiš omejitev prazno. Pri OpenAI najprej testiraj majhen batch.</small>
          </label>
          <div className="batch-submit">
            <strong>Trenutni filter vsebuje {new Intl.NumberFormat('sl-SI').format(result.total)} podjetij.</strong>
            <button className="button button-primary" type="submit">Zaženi batch generiranje</button>
          </div>
        </form>
      </section>
    </div>
  );
}
