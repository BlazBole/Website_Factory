'use client';

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="standalone-message inside-admin">
      <p className="eyebrow">Napaka</p>
      <h1>Podatkov ni bilo mogoče naložiti</h1>
      <p>{error.message}</p>
      <button className="button button-primary" type="button" onClick={reset}>Poskusi znova</button>
    </div>
  );
}
