import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="standalone-message">
      <p className="eyebrow">404</p>
      <h1>Stran ni najdena</h1>
      <p>Preveri naslov ali se vrni v administracijo.</p>
      <Link className="button button-primary" href="/admin">Nadzorna plošča</Link>
    </main>
  );
}
