import { loginAction } from '../actions';
import { SubmitButton } from '@/components/submit-button';

export const metadata = { title: 'Prijava', robots: { index: false, follow: false } };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const error = single(params.error);
  const next = single(params.next) ?? '/admin';
  const activated = single(params.activated) === '1';
  const loggedOut = single(params.loggedOut) === '1';

  return (
    <section className="auth-card">
      <div className="auth-brand"><span className="brand-mark">WF</span><strong>Website Factory</strong></div>
      <p className="eyebrow">Zaprta administracija</p>
      <h1>Prijava administratorja</h1>
      <p className="auth-intro">Po pravilnem geslu bo na tvoj registrirani e-poštni naslov poslana obvezna enkratna koda.</p>

      {error ? <div className="alert alert-error" role="alert">{error}</div> : null}
      {activated ? <div className="alert alert-success">Račun je aktiviran. Prijavi se z novim geslom.</div> : null}
      {loggedOut ? <div className="alert alert-success">Uspešno si se odjavil.</div> : null}

      <form action={loginAction} className="auth-form">
        <input type="hidden" name="next" value={next} />
        <label className="field">
          <span>E-poštni naslov</span>
          <input name="email" type="email" autoComplete="username" required maxLength={320} autoFocus />
        </label>
        <label className="field">
          <span>Geslo</span>
          <input name="password" type="password" autoComplete="current-password" required minLength={1} maxLength={128} />
        </label>
        <SubmitButton className="auth-submit" pendingText="Preverjam ...">Nadaljuj na 2FA</SubmitButton>
      </form>

      <p className="auth-footnote">Javna registracija ne obstaja. Račun lahko ustvari samo že prijavljen administrator ali varni bootstrap ukaz.</p>
    </section>
  );
}
