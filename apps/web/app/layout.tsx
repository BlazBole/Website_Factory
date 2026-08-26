import type { Metadata } from 'next';
import './globals.css';
import './demo-site.css';

export const metadata: Metadata = {
  title: {
    default: 'Website Factory MVP',
    template: '%s | Website Factory',
  },
  description: 'Lokalni MVP za pripravo personaliziranih demo spletnih strani za mala podjetja.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sl">
      <body>{children}</body>
    </html>
  );
}
