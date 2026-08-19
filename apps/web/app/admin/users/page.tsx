import { Badge } from '@/components/badge';
import { SubmitButton } from '@/components/submit-button';
import { getAdminUsersData, getCurrentAdminData } from '@/lib/api';
import {
  deletePendingAdminAction,
  inviteAdminAction,
  resendInvitationAction,
  revokeAdminSessionsAction,
  updateAdminStatusAction,
} from './actions';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function date(value: string | null): string {
  return value ? new Intl.DateTimeFormat('sl-SI', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';
}

export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [users, currentUser] = await Promise.all([getAdminUsersData(), getCurrentAdminData()]);
  const success = single(params.success);
  const error = single(params.error);
  const debugUrl = single(params.debugUrl);

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Zaprti uporabniški sistem</p>
          <h1>Administratorji</h1>
          <p>Javne registracije ni. Novega administratorja lahko povabi samo že prijavljen administrator.</p>
        </div>
      </header>

      {success ? <div className="alert alert-success">{success}</div> : null}
      {error ? <div className="alert alert-error">{error}</div> : null}
      {debugUrl ? (
        <div className="alert alert-warning">
          <strong>Lokalni način:</strong> aktivacijska povezava je <a className="text-link" href={debugUrl}>{debugUrl}</a>. V javni namestitvi izklopi AUTH_DEBUG_LINKS.
        </div>
      ) : null}

      <section className="card page-narrow">
        <div className="section-heading">
          <div><p className="eyebrow">Novo povabilo</p><h2>Dodaj administratorja</h2></div>
        </div>
        <form action={inviteAdminAction} className="form-grid">
          <label className="field">
            <span>Ime in priimek</span>
            <input name="fullName" required minLength={2} maxLength={160} />
          </label>
          <label className="field">
            <span>E-poštni naslov</span>
            <input name="email" type="email" required maxLength={320} />
          </label>
          <div className="form-actions field-span-2">
            <SubmitButton pendingText="Ustvarjam povabilo ...">Pošlji varno povabilo</SubmitButton>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="section-heading">
          <div><p className="eyebrow">Dostop</p><h2>{users.length} administratorskih računov</h2></div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Administrator</th><th>Status</th><th>Zadnja prijava</th><th>Ustvarjen</th><th>Dejanja</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td><strong>{user.fullName}</strong><small>{user.email}{user.id === currentUser.id ? ' · trenutni uporabnik' : ''}</small></td>
                  <td>
                    <Badge tone={user.status === 'ACTIVE' ? 'success' : user.status === 'PENDING' ? 'warning' : 'danger'}>
                      {user.status === 'ACTIVE' ? 'Aktiven' : user.status === 'PENDING' ? 'Čaka na aktivacijo' : 'Onemogočen'}
                    </Badge>
                  </td>
                  <td>{date(user.lastLoginAt)}</td>
                  <td>{date(user.createdAt)}</td>
                  <td>
                    <div className="table-actions-wrap">
                      {user.status === 'PENDING' ? (
                        <>
                          <form action={resendInvitationAction}><input type="hidden" name="userId" value={user.id} /><button className="button button-secondary" type="submit">Ponovi povabilo</button></form>
                          <form action={deletePendingAdminAction}><input type="hidden" name="userId" value={user.id} /><button className="button button-danger" type="submit">Odstrani</button></form>
                        </>
                      ) : (
                        <>
                          <form action={updateAdminStatusAction}>
                            <input type="hidden" name="userId" value={user.id} />
                            <input type="hidden" name="status" value={user.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE'} />
                            <button className={user.status === 'ACTIVE' ? 'button button-danger' : 'button button-secondary'} type="submit" disabled={user.id === currentUser.id && user.status === 'ACTIVE'}>
                              {user.status === 'ACTIVE' ? 'Onemogoči' : 'Omogoči'}
                            </button>
                          </form>
                          <form action={revokeAdminSessionsAction}><input type="hidden" name="userId" value={user.id} /><button className="button button-secondary" type="submit">Prekliči seje</button></form>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
