import { activateAdminAction } from '../actions';
import { SubmitButton } from '@/components/submit-button';
import { ApiError, inspectInvitationRequest } from '@/lib/api';
import { getInvitationCookie } from '@/lib/auth-session';
import type { AdminInvitationPreview } from '@website-factory/contracts';

export const metadata = { title: 'Aktivacija računa', robots: { index: false, follow: false } };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ActivatePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const token = await getInvitationCookie();
  const error = single(params.error);
  let invitation: AdminInvitationPreview | null = null;
  let invitationError: string | null = null;

  if (token) {
    try {
      invitation = await inspectInvitationRequest(token);
    } catch (caught) {
      invitationError = caught instanceof ApiError ? caught.message : 'Povabila ni mogoče preveriti.';
    }
  } else {
    invitationError = 'Povabilna seja manjka ali je potekla. Odpri najnovejšo povezavo iz e-pošte.';
  }

  return (
    <section className="auth-card">
      <div className="auth-brand"><span className="brand-mark">WF</span><strong>Website Factory</strong></div>
      <p className="eyebrow">Povabilo administratorja</p>
      <h1>Aktiviraj račun</h1>

      {invitationError ? (
        <div className="alert alert-error" role="alert">{invitationError}</div>
      ) : (
        <>
          <p className="auth-intro">Račun za <strong>{invitation?.email}</strong> bo aktiviran z imenom {invitation?.fullName}.</p>
          {error ? <div className="alert alert-error" role="alert">{error}</div> : null}
          <form action={activateAdminAction} className="auth-form">
            <label className="field">
              <span>Novo geslo</span>
              <input name="password" type="password" autoComplete="new-password" required minLength={14} maxLength={128} />
            </label>
            <label className="field">
              <span>Ponovi geslo</span>
              <input name="passwordConfirmation" type="password" autoComplete="new-password" required minLength={14} maxLength={128} />
            </label>
            <p className="password-help">Uporabi vsaj 14 znakov in unikatno geslo, ki ga ne uporabljaš drugje.</p>
            <SubmitButton className="auth-submit" pendingText="Aktiviram ...">Aktiviraj račun</SubmitButton>
          </form>
        </>
      )}
    </section>
  );
}
