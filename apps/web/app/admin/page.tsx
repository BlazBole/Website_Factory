import Link from 'next/link';
import { Badge } from '@/components/badge';
import { StatCard } from '@/components/stat-card';
import { getDashboardData } from '@/lib/api';
import { companyStatusLabels, nicheLabels } from '@/lib/labels';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const dashboard = await getDashboardData();

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Pregled sistema</p>
          <h1>Nadzorna plošča</h1>
          <p>Spremljaj podjetja, pripravljene demo strani in ocenjeno porabo AI.</p>
        </div>
        <Link className="button button-primary" href="/admin/companies/new">
          Dodaj podjetje
        </Link>
      </header>

      <section className="stats-grid" aria-label="Ključni kazalniki">
        <StatCard label="Podjetja" value={dashboard.companies} hint="v lokalni bazi" />
        <StatCard label="Generirane strani" value={dashboard.generatedSites} hint="vključno z objavljenimi" />
        <StatCard label="Objavljene strani" value={dashboard.publishedSites} hint="status PUBLISHED" />
        <StatCard label="AI generacije" value={dashboard.generations} hint={`${dashboard.failedGenerations} neuspešnih`} />
        <StatCard
          label="Ocenjeni AI strošek"
          value={`$${dashboard.estimatedAiCostUsd.toFixed(6)}`}
          hint="na osnovi nastavljenih cen"
        />
      </section>

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Zadnji vnosi</p>
            <h2>Nedavno dodana podjetja</h2>
          </div>
          <Link className="text-link" href="/admin/companies">
            Prikaži vsa
          </Link>
        </div>

        {dashboard.recentCompanies.length === 0 ? (
          <div className="empty-state">
            <h3>Še ni podjetij</h3>
            <p>Dodaj prvo podjetje in ustvari demo vsebino brez AI stroška.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Podjetje</th>
                  <th>Niša</th>
                  <th>Status</th>
                  <th>Kraj</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentCompanies.map((company) => (
                  <tr key={company.id}>
                    <td>
                      <Link className="table-link" href={`/admin/companies/${company.id}`}>
                        {company.displayName ?? company.legalName}
                      </Link>
                      <small>{company.legalName}</small>
                    </td>
                    <td>{nicheLabels[company.niche]}</td>
                    <td>
                      <Badge tone={company.status === 'WON' ? 'success' : 'neutral'}>
                        {companyStatusLabels[company.status]}
                      </Badge>
                    </td>
                    <td>{company.city ?? '—'}</td>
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
