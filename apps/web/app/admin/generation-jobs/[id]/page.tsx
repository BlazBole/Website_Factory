import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AutoRefresh } from '@/components/auto-refresh';
import { Badge } from '@/components/badge';
import { SubmitButton } from '@/components/submit-button';
import { ApiError, getDemoGenerationJobData } from '@/lib/api';
import {
  classificationModeLabels,
  demoItemStatusLabels,
  demoJobStatusLabels,
  providerLabels,
  themeSelectionLabels,
} from '@/lib/labels';
import { cancelDemoGenerationJobAction } from '../../actions';

export const dynamic = 'force-dynamic';

type Params = Promise<{ id: string }>;
const activeStatuses = new Set(['QUEUED', 'RUNNING']);

function formatNumber(value: number): string {
  return new Intl.NumberFormat('sl-SI').format(value);
}

function statusTone(status: string): 'neutral' | 'success' | 'danger' | 'warning' | 'info' {
  if (status === 'SUCCEEDED') return 'success';
  if (status === 'FAILED') return 'danger';
  if (status === 'PARTIAL' || status === 'CANCELLED' || status === 'SKIPPED') return 'warning';
  if (status === 'QUEUED' || status === 'RUNNING') return 'info';
  return 'neutral';
}

export default async function GenerationJobDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  let data;
  try {
    data = await getDemoGenerationJobData(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const { job, recentItems } = data;
  const active = activeStatuses.has(job.status);
  const percentage = job.requestedCount > 0
    ? Math.min(100, Math.round((job.processedCount / job.requestedCount) * 100))
    : 100;

  return (
    <div className="page-stack">
      <AutoRefresh active={active} />
      <header className="page-header">
        <div>
          <Link className="back-link" href="/admin/generation-jobs">← Nazaj na opravila</Link>
          <div className="title-row">
            <h1>Batch #{job.id.slice(0, 8)}</h1>
            <Badge tone={statusTone(job.status)}>{demoJobStatusLabels[job.status]}</Badge>
          </div>
          <p>
            {job.selectionMode === 'SELECTED' ? 'Ročno označena podjetja' : job.selectionMode === 'ALL' ? 'Vsa podjetja po varnih privzetih pravilih' : 'Podjetja iz trenutnega filtra'}.
          </p>
        </div>
        <div className="header-actions">
          <Link className="button button-secondary" href="/admin/sites">Odpri demo strani</Link>
          {active ? (
            <form action={cancelDemoGenerationJobAction.bind(null, job.id)}>
              <SubmitButton variant="danger" pendingText="Preklicujem ...">Prekliči opravilo</SubmitButton>
            </form>
          ) : null}
        </div>
      </header>

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Napredek</p>
            <h2>{percentage}% zaključeno</h2>
          </div>
          <span className="muted">{formatNumber(job.processedCount)} / {formatNumber(job.requestedCount)}</span>
        </div>
        <div className="progress-shell progress-large"><div className="progress-bar" style={{ width: `${percentage}%` }} /></div>
        <div className="job-metrics generation-metrics">
          <div><span>Uspešno</span><strong>{formatNumber(job.succeededCount)}</strong></div>
          <div><span>Napake</span><strong>{formatNumber(job.failedCount)}</strong></div>
          <div><span>Preskočeno</span><strong>{formatNumber(job.skippedCount)}</strong></div>
          <div><span>Preostalo</span><strong>{formatNumber(Math.max(0, job.requestedCount - job.processedCount))}</strong></div>
          <div><span>Ponudnik</span><strong>{providerLabels[job.provider]}</strong></div>
          <div><span>Klasifikacija</span><strong>{classificationModeLabels[job.classificationMode]}</strong></div>
          <div><span>Tema</span><strong>{themeSelectionLabels[job.theme]}</strong></div>
          <div><span>Regeneracija</span><strong>{job.regenerateExisting ? 'Da' : 'Ne'}</strong></div>
        </div>
        {job.errorMessage ? <div className="alert alert-danger">{job.errorMessage}</div> : null}
      </section>

      <section className="split-grid">
        <article className="card">
          <p className="eyebrow">Filter opravila</p>
          <h2>Materializiran izbor</h2>
          <dl className="detail-list">
            <div><dt>Način izbora</dt><dd>{job.selectionMode}</dd></div>
            <div><dt>Največ podjetij</dt><dd>{job.maxCompanies ? formatNumber(job.maxCompanies) : 'brez omejitve'}</dd></div>
            <div><dt>Vir</dt><dd>{job.companyFilter.source ?? 'vsi viri'}</dd></div>
            <div><dt>Niša</dt><dd>{job.companyFilter.niche ?? 'vse niše'}</dd></div>
            <div><dt>Kraj</dt><dd>{job.companyFilter.city ?? 'vsi kraji'}</dd></div>
            <div><dt>Samo aktivni</dt><dd>{job.companyFilter.sourceActiveOnly ? 'da' : 'ne'}</dd></div>
            <div><dt>Brez podružnic</dt><dd>{job.companyFilter.excludeBranches ? 'da' : 'ne'}</dd></div>
            <div><dt>Samo brez demo strani</dt><dd>{job.companyFilter.onlyWithoutSite ? 'da' : 'ne'}</dd></div>
          </dl>
        </article>
        <article className="card">
          <p className="eyebrow">Časovnica</p>
          <h2>Izvajanje</h2>
          <dl className="detail-list">
            <div><dt>Ustvarjeno</dt><dd>{new Intl.DateTimeFormat('sl-SI', { dateStyle: 'short', timeStyle: 'medium' }).format(new Date(job.createdAt))}</dd></div>
            <div><dt>Začetek</dt><dd>{job.startedAt ? new Intl.DateTimeFormat('sl-SI', { dateStyle: 'short', timeStyle: 'medium' }).format(new Date(job.startedAt)) : '—'}</dd></div>
            <div><dt>Zaključek</dt><dd>{job.completedAt ? new Intl.DateTimeFormat('sl-SI', { dateStyle: 'short', timeStyle: 'medium' }).format(new Date(job.completedAt)) : '—'}</dd></div>
            <div><dt>Trenutno podjetje</dt><dd>{job.currentCompanyId ?? '—'}</dd></div>
          </dl>
        </article>
      </section>

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Zadnji elementi</p>
            <h2>Podjetja v opravilu</h2>
          </div>
          <span className="muted">zadnjih {recentItems.length}</span>
        </div>
        {recentItems.length === 0 ? (
          <div className="empty-state compact-empty"><p>Opravilo še ni začelo obdelovati podjetij.</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Podjetje</th><th>Status</th><th>Zaključek</th><th>Rezultat</th></tr></thead>
              <tbody>
                {recentItems.map((item) => (
                  <tr key={item.id}>
                    <td><Link className="table-link" href={`/admin/companies/${item.companyId}`}>{item.companyName}</Link><small>{item.companyId}</small></td>
                    <td><Badge tone={statusTone(item.status)}>{demoItemStatusLabels[item.status]}</Badge></td>
                    <td>{item.completedAt ? new Intl.DateTimeFormat('sl-SI', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(item.completedAt)) : '—'}</td>
                    <td>
                      {item.siteId ? <Link className="text-link" href={`/admin/sites/${item.siteId}`}>Odpri demo</Link> : '—'}
                      {item.errorMessage ? <small title={item.errorMessage}>{item.errorMessage}</small> : null}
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
