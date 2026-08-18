import Link from 'next/link';
import { Badge } from '@/components/badge';
import { getSitesData } from '@/lib/api';
import { providerLabels, siteStatusLabels, themeLabels } from '@/lib/labels';

export const dynamic = 'force-dynamic';

export default async function SitesPage() {
  const sites = await getSitesData();

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Ustvarjena ponudba</p>
          <h1>Demo strani</h1>
          <p>Pregled generiranih vsebin, tem in statusov objave.</p>
        </div>
        <Link className="button button-primary" href="/admin/companies">
          Izberi podjetje
        </Link>
      </header>

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Vse strani</p>
            <h2>{sites.length} demo strani</h2>
          </div>
        </div>

        {sites.length === 0 ? (
          <div className="empty-state">
            <h3>Ni ustvarjenih strani</h3>
            <p>Odpri podjetje in za začetek izberi brezplačni mock generator.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Podjetje</th>
                  <th>Status</th>
                  <th>Tema</th>
                  <th>Ponudnik</th>
                  <th>Posodobljeno</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {sites.map(({ site, company }) => (
                  <tr key={site.id}>
                    <td>
                      <Link className="table-link" href={`/admin/sites/${site.id}`}>
                        {company.displayName ?? company.legalName}
                      </Link>
                      <small>/demo/{site.slug}</small>
                    </td>
                    <td>
                      <Badge tone={site.status === 'PUBLISHED' ? 'success' : 'info'}>
                        {siteStatusLabels[site.status]}
                      </Badge>
                    </td>
                    <td>{themeLabels[site.theme]}</td>
                    <td>{site.provider ? providerLabels[site.provider] : '—'}</td>
                    <td>{new Intl.DateTimeFormat('sl-SI').format(new Date(site.updatedAt))}</td>
                    <td className="actions-cell">
                      <Link className="text-link" href={`/demo/${site.slug}`} target="_blank">
                        Demo
                      </Link>
                      <Link className="text-link" href={`/admin/sites/${site.id}`}>
                        Uredi
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
