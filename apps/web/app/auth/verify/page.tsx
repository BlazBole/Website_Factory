import { resendTwoFactorAction, verifyTwoFactorAction } from '../actions';
import { SubmitButton } from '@/components/submit-button';

export const metadata = { title: 'Potrditev prijave', robots: { index: false, follow: false } };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function VerifyPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const error = single(params.error);
  const next = single(params.next) ?? '/admin';
  const sent = single(params.sent) === '1';

  return (
    <section className="auth-card">
      <div className="auth-brand"><span className="brand-mark">WF</span><strong>Website Factory</strong></div>
      <p className="eyebrow">Obvezna druga stopnja</p>
      <h1>Vnesi kodo iz e-pošte</h1>
      <p className="auth-intro">Koda vsebuje 8 številk, velja kratek čas in jo je mogoče uporabiti samo enkrat.</p>

      {error ? <div className="alert alert-error" role="alert">{error}</div> : null}
      {sent ? <div className="alert alert-success">Poslana je bila nova koda. Prejšnja ne velja več.</div> : null}

      <form action={verifyTwoFactorAction} className="auth-form">
        <input type="hidden" name="next" value={next} />
        <label className="field">
          <span>8-mestna potrditvena koda</span>
          <input
            className="otp-input"
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{8}"
            minLength={8}
            maxLength={8}
            required
            autoFocus
          />
        </label>
        <SubmitButton className="auth-submit" pendingText="Potrjujem ...">Prijavi me</SubmitButton>
      </form>

      <form action={resendTwoFactorAction} className="auth-secondary-form">
        <input type="hidden" name="next" value={next} />
        <SubmitButton variant="secondary" pendingText="Pošiljam ...">Pošlji novo kodo</SubmitButton>
      </form>
    </section>
  );
}
