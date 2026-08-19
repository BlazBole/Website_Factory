import { SubmitButton } from '@/components/submit-button';
import { getAdminSessionsData, getCurrentAdminData } from '@/lib/api';
import { changePasswordAction, revokeOwnSessionAction } from './actions';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
function date(value: string): string {
  return new Intl.DateTimeFormat('sl-SI', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export default async function AccountPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [user, sessions] = await Promise.all([getCurrentAdminData(), getAdminSessionsData()]);
  const success = single(params.success);
  const error = single(params.error);

  return (
    <div className="page-stack page-narrow">
      <header className="page-header"><div><p className="eyebrow">Varnost računa</p><h1>Moj račun</h1><p>{user.fullName} · {user.email}</p></div></header>
      {success ? <div className="alert alert-success">{success}</div> : null}
      {error ? <div className="alert alert-error">{error}</div> : null}

      <section className="card">
        <div className="section-heading"><div><p className="eyebrow">Geslo</p><h2>Spremeni geslo</h2></div></div>
        <form action={changePasswordAction} className="form-grid">
          <label className="field field-span-2"><span>Trenutno geslo</span><input name="currentPassword" type="password" autoComplete="current-password" required maxLength={128} /></label>
          <label className="field"><span>Novo geslo</span><input name="newPassword" type="password" autoComplete="new-password" required minLength={14} maxLength={128} /></label>
          <label className="field"><span>Ponovi novo geslo</span><input name="newPasswordConfirmation" type="password" autoComplete="new-password" required minLength={14} maxLength={128} /></label>
          <p className="password-help field-span-2">Po spremembi gesla bodo vse druge aktivne seje preklicane.</p>
          <div className="form-actions field-span-2"><SubmitButton pendingText="Spreminjam ...">Spremeni geslo</SubmitButton></div>
        </form>
      </section>

      <section className="card">
        <div className="section-heading"><div><p className="eyebrow">Naprave</p><h2>Aktivne in pretekle seje</h2></div></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Seja</th><th>Zadnja aktivnost</th><th>Veljavnost</th><th>Naslov</th><th></th></tr></thead>
            <tbody>
              {sessions.map((session) => (
                <tr key={session.id}>
                  <td><strong>{session.current ? 'Trenutna seja' : session.revokedAt ? 'Preklicana' : session.expired ? 'Potekla' : 'Aktivna'}</strong><small>{session.userAgent ?? 'Neznan odjemalec'}</small></td>
                  <td>{date(session.lastSeenAt)}</td>
                  <td>{session.revokedAt ? `Preklicana ${date(session.revokedAt)}` : date(session.expiresAt)}</td>
                  <td>{session.ipAddress ?? '—'}</td>
                  <td>{!session.current && !session.revokedAt && !session.expired ? <form action={revokeOwnSessionAction}><input type="hidden" name="sessionId" value={session.id} /><button className="button button-danger" type="submit">Prekliči</button></form> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
