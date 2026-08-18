import {
  companyStatusSchema,
  nicheSchema,
  type CompanyStatus,
  type Niche,
} from '@website-factory/contracts';
import Link from 'next/link';
import { Badge } from '@/components/badge';
import { getCompaniesData, getMetadataData } from '@/lib/api';
import { companyStatusLabels, nicheLabels } from '@/lib/labels';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function pageUrl(
  page: number,
  filters: {
    search?: string | undefined;
    status?: CompanyStatus | undefined;
    niche?: Niche | undefined;
  },
): string {
  const params = new URLSearchParams({ page: String(page) });
  if (filters.search) params.set('search', filters.search);
  if (filters.status) params.set('status', filters.status);
  if (filters.niche) params.set('niche', filters.niche);
  return `/admin/companies?${params.toString()}`;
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

  const [result, metadata] = await Promise.all([
    getCompaniesData({ page, limit: 20, search, status, niche }),
    getMetadataData(),
  ]);

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Leadi in stranke</p>
          <h1>Podjetja</h1>
          <p>Ročno dodani ali pozneje uvoženi poslovni subjekti.</p>
        </div>
        <Link className="button button-primary" href="/admin/companies/new">
          Dodaj podjetje
        </Link>
      </header>

      <form className="card filters" method="get">
        <label className="field filter-search">
          <span>Iskanje</span>
          <input name="search" defaultValue={search ?? ''} placeholder="Naziv, kraj ali številka ..." />
        </label>
        <label className="field">
          <span>Status</span>
          <select name="status" defaultValue={status ?? ''}>
            <option value="">Vsi statusi</option>
            {metadata.companyStatuses.map((item) => (
              <option key={item} value={item}>
                {companyStatusLabels[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Niša</span>
          <select name="niche" defaultValue={niche ?? ''}>
            <option value="">Vse niše</option>
            {metadata.niches.map((item) => (
              <option key={item} value={item}>
                {nicheLabels[item]}
              </option>
            ))}
          </select>
        </label>
        <button className="button button-secondary filter-button" type="submit">
          Filtriraj
        </button>
      </form>

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Rezultati</p>
            <h2>{result.total} podjetij</h2>
          </div>
          <span className="muted">Stran {result.page} od {Math.max(result.totalPages, 1)}</span>
        </div>

        {result.items.length === 0 ? (
          <div className="empty-state">
            <h3>Ni zadetkov</h3>
            <p>Spremeni filtre ali dodaj novo podjetje.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Podjetje</th>
                  <th>Niša</th>
                  <th>Status</th>
                  <th>Kontakt</th>
                  <th>Dodano</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((company) => (
                  <tr key={company.id}>
                    <td>
                      <Link className="table-link" href={`/admin/companies/${company.id}`}>
                        {company.displayName ?? company.legalName}
                      </Link>
                      <small>{company.city ?? company.legalName}</small>
                    </td>
                    <td>{nicheLabels[company.niche]}</td>
                    <td>
                      <Badge
                        tone={
                          company.status === 'WON'
                            ? 'success'
                            : company.status === 'LOST'
                              ? 'danger'
                              : company.status === 'CONTENT_READY'
                                ? 'info'
                                : 'neutral'
                        }
                      >
                        {companyStatusLabels[company.status]}
                      </Badge>
                    </td>
                    <td>
                      {company.email ?? company.phone ?? '—'}
                      {company.websiteUrl ? <small>Obstoječa stran</small> : null}
                    </td>
                    <td>{new Intl.DateTimeFormat('sl-SI').format(new Date(company.createdAt))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {result.totalPages > 1 ? (
          <nav className="pagination" aria-label="Strani rezultatov">
            {page > 1 ? (
              <Link className="button button-secondary" href={pageUrl(page - 1, { search, status, niche })}>
                Nazaj
              </Link>
            ) : <span />}
            {page < result.totalPages ? (
              <Link className="button button-secondary" href={pageUrl(page + 1, { search, status, niche })}>
                Naprej
              </Link>
            ) : null}
          </nav>
        ) : null}
      </section>
    </div>
  );
}
