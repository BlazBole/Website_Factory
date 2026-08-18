import Link from 'next/link';
import { AutoRefresh } from '@/components/auto-refresh';
import { Badge } from '@/components/badge';
import { SubmitButton } from '@/components/submit-button';
import { getRegistryOverviewData } from '@/lib/api';
import { opsiSyncStatusLabels } from '@/lib/labels';
import { cancelRegistrySyncAction, startRegistrySyncAction } from '../actions';

export const dynamic = 'force-dynamic';

const activeStatuses = new Set(['QUEUED', 'DOWNLOADING', 'IMPORTING', 'FINALIZING']);

function formatNumber(value: number): string {
  return new Intl.NumberFormat('sl-SI').format(value);
}

function formatBytes(value: number): string {
  if (value <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
  return `${(value / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

function statusTone(status: string): 'neutral' | 'success' | 'danger' | 'warning' | 'info' {
  if (status === 'SUCCEEDED') return 'success';
  if (status === 'FAILED') return 'danger';
  if (status === 'CANCELLED') return 'warning';
  if (activeStatuses.has(status)) return 'info';
  return 'neutral';
}

export default async function RegistryPage() {
  const overview = await getRegistryOverviewData();
  const job = overview.latestSyncJob;
  const active = job ? activeStatuses.has(job.status) : false;
  const progress = job?.sourceContentLength
    ? Math.min(100, Math.round((job.downloadedBytes / job.sourceContentLength) * 100))
    : null;

  return (
    <div className="page-stack">
      <AutoRefresh active={active} />

      <header className="page-header">
        <div>
          <p className="eyebrow">Javni poslovni register</p>
          <h1>OPSI PRS sinhronizacija</h1>
          <p>
            Pretočno prenesi javni PRS CSV in ga z UPSERT postopkom shrani v lokalni PostgreSQL.
            Ponovna sinhronizacija osveži obstoječe zapise po matični številki.
          </p>
        </div>
        <div className="header-actions">
          <Link className="button button-secondary" href="/admin/companies?source=opsi_prs">
            Odpri register podjetij
          </Link>
          {!active ? (
            <form action={startRegistrySyncAction}>
              <SubmitButton pendingText="Zaganjam ...">Sinhroniziraj OPSI CSV</SubmitButton>
            </form>
          ) : null}
        </div>
      </header>

      <section className="stats-grid registry-stats">
        <article className="stat-card">
          <span className="stat-label">Vsi OPSI zapisi</span>
          <strong className="stat-value">{formatNumber(overview.importedCompanyCount)}</strong>
          <span className="stat-hint">v lokalni bazi</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Aktivni v viru</span>
          <strong className="stat-value">{formatNumber(overview.activeCompanyCount)}</strong>
          <span className="stat-hint">videni v zadnji uspešni sinhronizaciji</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Neaktivni / odstranjeni</span>
          <strong className="stat-value">{formatNumber(overview.inactiveCompanyCount)}</strong>
          <span className="stat-hint">ostanejo v zgodovini</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Brez demo strani</span>
          <strong className="stat-value">{formatNumber(overview.companiesWithoutDemoCount)}</strong>
          <span className="stat-hint">pripravljeni za izbor</span>
        </article>
      </section>

      <section className="split-grid">
        <article className="card">
          <p className="eyebrow">Vir podatkov</p>
          <h2>{overview.source.label}</h2>
          <p>{overview.source.note}</p>
          <dl className="detail-list">
            <div>
              <dt>Koda vira</dt>
              <dd>{overview.source.code}</dd>
            </div>
            <div>
              <dt>Način</dt>
              <dd>Streaming UTF-16 CSV → normalizacija → PostgreSQL UPSERT</dd>
            </div>
            <div>
              <dt>Ključ združevanja</dt>
              <dd>Matična številka</dd>
            </div>
            <div>
              <dt>Spletni naslov vira</dt>
              <dd className="break-all">{overview.source.datasetUrl}</dd>
            </div>
          </dl>
        </article>

        <article className="card safety-card">
          <p className="eyebrow">Kaj se uvozi</p>
          <h2>Registrska dejstva, ne izmišljene storitve</h2>
          <ul className="check-list">
            <li>Matična številka in popolno ime.</li>
            <li>Pravnoorganizacijska oblika in registrski organ.</li>
            <li>Naslov, naselje, poštna številka, pošta in država.</li>
            <li>HSEID ter podatek, ali gre verjetno za podružnico.</li>
            <li>Začetna niša iz lokalnih pravil; AI se uporabi šele pri generiranju.</li>
          </ul>
        </article>
      </section>

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Zadnja sinhronizacija</p>
            <h2>{job ? opsiSyncStatusLabels[job.status] : 'Še ni bila zagnana'}</h2>
          </div>
          {job ? <Badge tone={statusTone(job.status)}>{opsiSyncStatusLabels[job.status]}</Badge> : null}
        </div>

        {!job ? (
          <div className="empty-state">
            <h3>Lokalni register je prazen</h3>
            <p>Zaženi prvo sinhronizacijo. Prenos in uvoz tečeta v ozadju.</p>
          </div>
        ) : (
          <>
            <div className="progress-shell" aria-label="Napredek prenosa">
              <div className="progress-bar" style={{ width: `${progress ?? (active ? 12 : 100)}%` }} />
            </div>
            <div className="job-metrics">
              <div><span>Preneseno</span><strong>{formatBytes(job.downloadedBytes)}{job.sourceContentLength ? ` / ${formatBytes(job.sourceContentLength)}` : ''}</strong></div>
              <div><span>Obdelane vrstice</span><strong>{formatNumber(job.processedRows)}</strong></div>
              <div><span>Novi zapisi</span><strong>{formatNumber(job.insertedCount)}</strong></div>
              <div><span>Posodobljeni</span><strong>{formatNumber(job.updatedCount)}</strong></div>
              <div><span>Preskočeni</span><strong>{formatNumber(job.skippedCount)}</strong></div>
              <div><span>Napake vrstic</span><strong>{formatNumber(job.failedCount)}</strong></div>
              <div><span>Označeni neaktivni</span><strong>{formatNumber(job.deactivatedCount)}</strong></div>
              <div><span>Zadnje podjetje</span><strong title={job.lastCompanyName ?? undefined}>{job.lastCompanyName ?? '—'}</strong></div>
            </div>

            {job.errorMessage ? <div className="alert alert-danger">{job.errorMessage}</div> : null}

            <div className="job-footer">
              <span className="muted">
                Začetek: {job.startedAt ? new Intl.DateTimeFormat('sl-SI', { dateStyle: 'short', timeStyle: 'medium' }).format(new Date(job.startedAt)) : '—'}
              </span>
              {active ? (
                <form action={cancelRegistrySyncAction.bind(null, job.id)}>
                  <SubmitButton variant="danger" pendingText="Preklicujem ...">
                    Prekliči sinhronizacijo
                  </SubmitButton>
                </form>
              ) : (
                <form action={startRegistrySyncAction}>
                  <SubmitButton pendingText="Zaganjam ...">Ponovno sinhroniziraj</SubmitButton>
                </form>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
