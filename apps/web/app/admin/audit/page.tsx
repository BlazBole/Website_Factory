import {
  auditCategorySchema,
  auditOutcomeSchema,
  auditSourceSchema,
  type AuditCategory,
  type AuditOutcome,
  type AuditSource,
} from '@website-factory/contracts';
import Link from 'next/link';
import { Badge } from '@/components/badge';
import { getAdminAuditData, getAdminAuditOptionsData, type AdminAuditFilters } from '@/lib/api';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function validDate(value: string | undefined): string | undefined {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}

function eventLabel(eventType: string): string {
  const known: Record<string, string> = {
    HTTP_REQUEST: 'API zahteva (starejši zapis)',
    HTTP_AUTH_ACTION: 'Auth API dejanje',
    HTTP_ADMIN_MUTATION: 'Admin API sprememba',
    HTTP_SECURITY_DENIED: 'Varnostno zavrnjena API zahteva',
    HTTP_SERVER_ERROR: 'Napaka API strežnika',
    AUTH_LOGIN_SUCCEEDED: 'Uspešna prijava',
    AUTH_LOGIN_REJECTED: 'Zavrnjena prijava',
    AUTH_PASSWORD_REJECTED: 'Napačno geslo',
    AUTH_ACCOUNT_TEMPORARILY_LOCKED: 'Začasno zaklenjen račun',
    AUTH_PASSWORD_ACCEPTED_OTP_SENT: 'Geslo potrjeno · 2FA poslan',
    AUTH_OTP_REJECTED: 'Napačna 2FA koda',
    AUTH_OTP_LOCKED: '2FA izziv zaklenjen',
    AUTH_OTP_RESENT: '2FA koda ponovno poslana',
    AUTH_OTP_DELIVERY_FAILED: 'Napaka pri dostavi 2FA',
    AUTH_LOGOUT: 'Odjava',
    AUTH_PASSWORD_CHANGED: 'Spremenjeno geslo',
    AUTH_SESSION_REVOKED: 'Seja preklicana',
    AUTH_REFRESH_TOKEN_REUSE_DETECTED: 'Zaznana ponovna uporaba refresh tokena',
    ADMIN_INVITED: 'Povabljen administrator',
    ADMIN_ACCOUNT_ACTIVATED: 'Aktiviran administrator',
    ADMIN_ENABLED: 'Administrator omogočen',
    ADMIN_DISABLED: 'Administrator onemogočen',
    ADMIN_SESSIONS_REVOKED: 'Seje administratorja preklicane',
    ADMIN_PENDING_ACCOUNT_DELETED: 'Čakajoči administrator odstranjen',
  };
  return known[eventType] ?? eventType.replaceAll('_', ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase());
}

const categoryLabels: Record<AuditCategory, string> = {
  SECURITY: 'Varnost',
  APPLICATION: 'Aplikacija',
  ADMIN_ACCESS: 'Dostop',
  SYSTEM: 'Sistem',
};

const outcomeLabels: Record<AuditOutcome, string> = {
  SUCCESS: 'Uspešno',
  DENIED: 'Zavrnjeno',
  FAILED: 'Napaka',
};

const sourceLabels: Record<AuditSource, string> = {
  SEMANTIC: 'Dogodek',
  HTTP: 'HTTP',
};

function outcomeTone(outcome: AuditOutcome): 'success' | 'danger' | 'warning' {
  if (outcome === 'SUCCESS') return 'success';
  if (outcome === 'DENIED') return 'warning';
  return 'danger';
}

function categoryTone(category: AuditCategory): 'neutral' | 'info' | 'warning' | 'danger' {
  if (category === 'SECURITY') return 'warning';
  if (category === 'APPLICATION') return 'info';
  if (category === 'SYSTEM') return 'danger';
  return 'neutral';
}

function dateTime(value: string): string {
  return new Intl.DateTimeFormat('sl-SI', {
    dateStyle: 'medium',
    timeStyle: 'medium',
    timeZone: 'Europe/Ljubljana',
  }).format(new Date(value));
}

function duration(value: number | null): string {
  if (value == null) return '—';
  return value < 1000 ? `${value} ms` : `${(value / 1000).toFixed(2)} s`;
}

function pageUrl(page: number, filters: AdminAuditFilters): string {
  const params = new URLSearchParams({ page: String(page) });
  if (filters.fromDate) params.set('fromDate', filters.fromDate);
  if (filters.toDate) params.set('toDate', filters.toDate);
  if (filters.actorUserId) params.set('actorUserId', filters.actorUserId);
  if (filters.category) params.set('category', filters.category);
  if (filters.outcome) params.set('outcome', filters.outcome);
  if (filters.source) params.set('source', filters.source);
  if (filters.eventType) params.set('eventType', filters.eventType);
  if (filters.endpoint) params.set('endpoint', filters.endpoint);
  if (filters.method) params.set('method', filters.method);
  if (filters.statusCode) params.set('statusCode', String(filters.statusCode));
  if (filters.search) params.set('search', filters.search);
  return `/admin/audit?${params.toString()}`;
}

export default async function AuditPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawPage = Number(single(params.page) ?? 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const fromDate = validDate(single(params.fromDate));
  const toDate = validDate(single(params.toDate));
  const actorUserId = clean(single(params.actorUserId));
  const categoryResult = auditCategorySchema.safeParse(single(params.category));
  const outcomeResult = auditOutcomeSchema.safeParse(single(params.outcome));
  const sourceResult = auditSourceSchema.safeParse(single(params.source));
  const category = categoryResult.success ? categoryResult.data : undefined;
  const outcome = outcomeResult.success ? outcomeResult.data : undefined;
  const source = sourceResult.success ? sourceResult.data : undefined;
  const eventType = clean(single(params.eventType));
  const endpoint = clean(single(params.endpoint));
  const method = clean(single(params.method));
  const statusRaw = Number(single(params.statusCode));
  const statusCode = Number.isInteger(statusRaw) && statusRaw >= 100 && statusRaw <= 599 ? statusRaw : undefined;
  const search = clean(single(params.search));

  const filters: AdminAuditFilters = {
    page,
    limit: 50,
    ...(fromDate ? { fromDate } : {}),
    ...(toDate ? { toDate } : {}),
    ...(actorUserId ? { actorUserId } : {}),
    ...(category ? { category } : {}),
    ...(outcome ? { outcome } : {}),
    ...(source ? { source } : {}),
    ...(eventType ? { eventType } : {}),
    ...(endpoint ? { endpoint } : {}),
    ...(method ? { method } : {}),
    ...(statusCode ? { statusCode } : {}),
    ...(search ? { search } : {}),
  };

  const [result, options] = await Promise.all([
    getAdminAuditData(filters),
    getAdminAuditOptionsData(),
  ]);

  return (
    <div className="page-stack audit-page">
      <header className="page-header audit-header">
        <div>
          <div className="audit-title-row">
            <span className="security-orb" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4.5 6v5.2c0 4.7 3 8.1 7.5 9.8 4.5-1.7 7.5-5.1 7.5-9.8V6L12 3Z"/><path d="m9 12 2 2 4-4"/></svg>
            </span>
            <div>
              <p className="eyebrow">Zaledje · varnost in sledljivost</p>
              <h1>Audit dnevnik</h1>
            </div>
          </div>
          <p>
            Read-only pregled administratorskih prijav, varnostnih dogodkov in pomembnih API sprememb. Uspešni
            read-only GET/HEAD/OPTIONS klici se ne beležijo; zapisi se samodejno izbrišejo po 365 dneh.
          </p>
        </div>
        <div className="audit-live-chip"><span className="audit-live-dot" /> Relevantni dogodki · 365 dni</div>
      </header>

      <section className="audit-stats" aria-label="Povzetek filtriranih dogodkov">
        <article className="audit-stat-card audit-stat-primary"><span>Dogodki</span><strong>{result.summary.total.toLocaleString('sl-SI')}</strong><small>v trenutnem filtru</small></article>
        <article className="audit-stat-card"><span>Varnostni</span><strong>{result.summary.securityEvents.toLocaleString('sl-SI')}</strong><small>prijave, 2FA in zavrnitve</small></article>
        <article className="audit-stat-card audit-stat-warning"><span>Zavrnjeno</span><strong>{result.summary.denied.toLocaleString('sl-SI')}</strong><small>401 / 403 / 429 in blokade</small></article>
        <article className="audit-stat-card audit-stat-danger"><span>Napake</span><strong>{result.summary.failed.toLocaleString('sl-SI')}</strong><small>neuspešna dejanja ali zahteve</small></article>
        <article className="audit-stat-card"><span>Administratorji</span><strong>{result.summary.uniqueActors.toLocaleString('sl-SI')}</strong><small>unikatni izvajalci</small></article>
      </section>

      <form className="card audit-filter-card" method="get">
        <div className="section-heading audit-filter-heading">
          <div><p className="eyebrow">Forenzični filtri</p><h2>Zoži dnevnik</h2></div>
          <div className="audit-filter-actions"><Link className="button button-secondary" href="/admin/audit">Počisti</Link><button className="button button-primary" type="submit">Uporabi filtre</button></div>
        </div>
        <div className="audit-filter-grid">
          <label className="field audit-search-field"><span>Iskanje</span><input name="search" defaultValue={search ?? ''} placeholder="Dogodek, request ID, IP, resource ID ..." /></label>
          <label className="field"><span>Od datuma</span><input name="fromDate" type="date" defaultValue={fromDate ?? ''} /></label>
          <label className="field"><span>Do datuma</span><input name="toDate" type="date" defaultValue={toDate ?? ''} /></label>
          <label className="field"><span>Administrator</span><select name="actorUserId" defaultValue={actorUserId ?? ''}><option value="">Vsi administratorji</option>{options.users.map((user) => <option key={user.id} value={user.id}>{user.fullName} · {user.email}</option>)}</select></label>
          <label className="field"><span>Kategorija</span><select name="category" defaultValue={category ?? ''}><option value="">Vse kategorije</option><option value="SECURITY">Varnost</option><option value="APPLICATION">Aplikacija</option><option value="ADMIN_ACCESS">Dostop</option><option value="SYSTEM">Sistem</option></select></label>
          <label className="field"><span>Rezultat</span><select name="outcome" defaultValue={outcome ?? ''}><option value="">Vsi rezultati</option><option value="SUCCESS">Uspešno</option><option value="DENIED">Zavrnjeno</option><option value="FAILED">Napaka</option></select></label>
          <label className="field"><span>Vir zapisa</span><select name="source" defaultValue={source ?? ''}><option value="">Vsi viri</option><option value="SEMANTIC">Varnostni / aplikacijski dogodek</option><option value="HTTP">Pomembna HTTP zahteva</option></select></label>
          <label className="field"><span>Dogodek</span><select name="eventType" defaultValue={eventType ?? ''}><option value="">Vsi dogodki</option>{options.eventTypes.map((value) => <option key={value} value={value}>{eventLabel(value)}</option>)}</select></label>
          <label className="field audit-endpoint-field"><span>API endpoint</span><select name="endpoint" defaultValue={endpoint ?? ''}><option value="">Vsi endpointi</option>{options.endpoints.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          <label className="field"><span>HTTP metoda</span><select name="method" defaultValue={method ?? ''}><option value="">Vse metode</option>{options.methods.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          <label className="field"><span>Status koda</span><input name="statusCode" type="number" min="100" max="599" defaultValue={statusCode ?? ''} placeholder="npr. 401" /></label>
        </div>
        <div className="audit-filter-actions audit-filter-actions-mobile"><Link className="button button-secondary" href="/admin/audit">Počisti</Link><button className="button button-primary" type="submit">Uporabi filtre</button></div>
      </form>

      <section className="card audit-log-card">
        <div className="section-heading">
          <div><p className="eyebrow">Read-only sled</p><h2>{result.total.toLocaleString('sl-SI')} zapisov</h2><p className="muted">Najnovejši dogodki so prikazani prvi. Čas je prikazan v Europe/Ljubljana.</p></div>
          <span className="audit-page-counter">Stran {result.page} / {Math.max(result.totalPages, 1)}</span>
        </div>

        {result.items.length === 0 ? (
          <div className="empty-state"><h3>Ni audit dogodkov</h3><p>Spremeni filtre ali izvedi administratorsko dejanje.</p></div>
        ) : (
          <div className="audit-list">
            {result.items.map((event) => (
              <details className={`audit-event audit-event-${event.outcome.toLowerCase()}`} key={event.id}>
                <summary>
                  <span className={`audit-severity audit-severity-${event.severity.toLowerCase()}`} aria-label={`Resnost ${event.severity}`} />
                  <span className="audit-event-time">{dateTime(event.createdAt)}</span>
                  <span className="audit-event-main">
                    <strong>{event.source === 'HTTP' ? `${event.httpMethod ?? 'HTTP'} ${event.routePattern ?? event.requestPath ?? 'zahteva'}` : eventLabel(event.eventType)}</strong>
                    <small>{event.actor ? `${event.actor.fullName} · ${event.actor.email}` : 'Neavtenticiran / sistemski dogodek'}</small>
                  </span>
                  <span className="audit-event-badges">
                    <Badge tone={categoryTone(event.category)}>{categoryLabels[event.category]}</Badge>
                    <Badge tone={outcomeTone(event.outcome)}>{outcomeLabels[event.outcome]}</Badge>
                    {event.statusCode ? <span className={`http-status http-status-${Math.floor(event.statusCode / 100)}xx`}>{event.statusCode}</span> : null}
                  </span>
                  <span className="audit-chevron" aria-hidden="true">⌄</span>
                </summary>

                <div className="audit-event-detail">
                  <div className="audit-detail-grid">
                    <div><span>Vir</span><strong>{sourceLabels[event.source]}</strong></div>
                    <div><span>Dogodek</span><strong>{event.eventType}</strong></div>
                    <div><span>IP naslov</span><strong>{event.ipAddress ?? '—'}</strong></div>
                    <div><span>Trajanje</span><strong>{duration(event.durationMs)}</strong></div>
                    <div><span>Request ID</span><code>{event.requestId ?? '—'}</code></div>
                    <div><span>Seja</span><code>{event.sessionId ?? '—'}</code></div>
                    <div><span>Resource</span><strong>{event.resourceType ?? '—'}</strong><code>{event.resourceId ?? ''}</code></div>
                    <div><span>Ciljni admin</span><strong>{event.target ? event.target.fullName : '—'}</strong><small>{event.target?.email ?? ''}</small></div>
                  </div>
                  {event.userAgent ? <div className="audit-long-value"><span>User-Agent</span><code>{event.userAgent}</code></div> : null}
                  {Object.keys(event.metadata).length > 0 ? (
                    <div className="audit-metadata"><span>Varni metapodatki</span><pre>{JSON.stringify(event.metadata, null, 2)}</pre></div>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
        )}

        {result.totalPages > 1 ? (
          <nav className="pagination" aria-label="Strani audit dnevnika">
            {page > 1 ? <Link className="button button-secondary" href={pageUrl(page - 1, filters)}>← Novejši</Link> : <span />}
            {page < result.totalPages ? <Link className="button button-secondary" href={pageUrl(page + 1, filters)}>Starejši →</Link> : null}
          </nav>
        ) : null}
      </section>

      <section className="audit-security-note">
        <div className="security-note-icon">i</div>
        <div><strong>Varnostna zasnova · 365 dni</strong><p>Audit API je read-only. Beležijo se varnostni dogodki, auth dejanja, admin mutacije ter 401/403/429 in strežniške napake; uspešni read-only klici se izpustijo. Request body, Authorization header, cookies, gesla, OTP kode in tokeni se ne zapisujejo. Zapisi, starejši od 365 dni, se samodejno brišejo.</p></div>
      </section>
    </div>
  );
}
