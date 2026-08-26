import Link from 'next/link';
import { AutoRefresh } from '@/components/auto-refresh';
import { Badge } from '@/components/badge';
import { getDemoGenerationJobsData } from '@/lib/api';
import {
  classificationModeLabels,
  demoJobStatusLabels,
  providerLabels,
  themeSelectionLabels,
} from '@/lib/labels';

export const dynamic = 'force-dynamic';

const activeStatuses = new Set(['QUEUED', 'RUNNING']);

function formatNumber(value: number): string {
  return new Intl.NumberFormat('sl-SI').format(value);
}

function statusTone(status: string): 'neutral' | 'success' | 'danger' | 'warning' | 'info' {
  if (status === 'SUCCEEDED') return 'success';
  if (status === 'FAILED') return 'danger';
  if (status === 'PARTIAL' || status === 'CANCELLED') return 'warning';
  if (activeStatuses.has(status)) return 'info';
  return 'neutral';
}

export default async function GenerationJobsPage() {
  const jobs = await getDemoGenerationJobsData();
  const hasActive = jobs.some((job) => activeStatuses.has(job.status));

  return (
    <div className="page-stack">
      <AutoRefresh active={hasActive} />
      <header className="page-header">
        <div>
          <p className="eyebrow">Vztrajna opravila</p>
          <h1>Batch generiranje</h1>
          <p>
            Opravila se shranijo v PostgreSQL in po ponovnem zagonu API-ja nadaljujejo. Podjetja izbereš
            ali filtriraš na strani Podjetja.
          </p>
        </div>
        <Link className="button button-primary" href="/admin/companies?source=opsi_prs&onlyWithoutSite=true">
          Izberi podjetja
        </Link>
      </header>

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Zgodovina</p>
            <h2>{jobs.length} zadnjih opravil</h2>
          </div>
        </div>

        {jobs.length === 0 ? (
          <div className="empty-state">
            <h3>Batch opravila še ne obstajajo</h3>
            <p>Na seznamu podjetij označi podjetja ali uporabi filtre in zaženi generiranje.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Čas</th>
                  <th>Status</th>
                  <th>Izbor</th>
                  <th>Napredek</th>
                  <th>Konfiguracija</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => {
                  const percentage = job.requestedCount > 0
                    ? Math.round((job.processedCount / job.requestedCount) * 100)
                    : 100;
                  return (
                    <tr key={job.id}>
                      <td>
                        {new Intl.DateTimeFormat('sl-SI', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(job.createdAt))}
                        <small>{job.id.slice(0, 8)}</small>
                      </td>
                      <td><Badge tone={statusTone(job.status)}>{demoJobStatusLabels[job.status]}</Badge></td>
                      <td>
                        {job.selectionMode === 'SELECTED' ? 'Označena podjetja' : job.selectionMode === 'ALL' ? 'Vsa podjetja' : 'Filtriran izbor'}
                        <small>{formatNumber(job.requestedCount)} kandidatov</small>
                      </td>
                      <td>
                        <strong>{formatNumber(job.processedCount)} / {formatNumber(job.requestedCount)}</strong>
                        <small>{percentage}% · {formatNumber(job.succeededCount)} uspešnih · {formatNumber(job.failedCount)} napak</small>
                      </td>
                      <td>
                        {providerLabels[job.provider]} · {themeSelectionLabels[job.theme]}
                        <small>{classificationModeLabels[job.classificationMode]}</small>
                      </td>
                      <td className="actions-cell">
                        <Link className="text-link" href={`/admin/generation-jobs/${job.id}`}>Podrobnosti</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
