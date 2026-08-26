import type { SVGProps } from 'react';

export type DemoIconName =
  | 'arrow'
  | 'calendar'
  | 'call'
  | 'check'
  | 'clock'
  | 'document'
  | 'location'
  | 'mail'
  | 'menu'
  | 'spark'
  | 'star'
  | 'tools'
  | 'user'
  | 'x';

type Props = SVGProps<SVGSVGElement> & { name: DemoIconName };

export function DemoIcon({ name, ...props }: Props) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
    ...props,
  };

  switch (name) {
    case 'arrow':
      return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
    case 'calendar':
      return <svg {...common}><path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1Z" /><path d="M8 13h3v3H8z" /></svg>;
    case 'call':
      return <svg {...common}><path d="M7.5 4.5 10 8l-2 2.2c1.2 2.5 3.1 4.4 5.6 5.6l2.2-2 3.7 2.7c.4.3.6.9.4 1.4-.5 1.4-1.9 2.3-3.4 2.1C9.6 19.1 4.9 14.4 4 7.5c-.2-1.5.7-2.9 2.1-3.4.5-.2 1.1 0 1.4.4Z" /></svg>;
    case 'check':
      return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
    case 'clock':
      return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 8v5l3 2" /></svg>;
    case 'document':
      return <svg {...common}><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v5h5M10 13h5M10 17h5" /></svg>;
    case 'location':
      return <svg {...common}><path d="M12 21s6-5.2 6-11a6 6 0 1 0-12 0c0 5.8 6 11 6 11Z" /><circle cx="12" cy="10" r="2" /></svg>;
    case 'mail':
      return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
    case 'menu':
      return <svg {...common}><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
    case 'spark':
      return <svg {...common}><path d="m12 3 1.4 4.2L18 9l-4.6 1.8L12 15l-1.4-4.2L6 9l4.6-1.8L12 3Z" /><path d="m18.5 14 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" /></svg>;
    case 'star':
      return <svg {...common}><path d="m12 3 2.7 5.5 6 .9-4.4 4.2 1.1 6-5.4-2.8-5.4 2.8 1.1-6-4.4-4.2 6-.9L12 3Z" /></svg>;
    case 'tools':
      return <svg {...common}><path d="m14.5 6.5 3-3a4 4 0 0 1-5 5l-7.8 7.8a2 2 0 1 0 2.9 2.9l7.7-7.8a4 4 0 0 1 5-5l-3 3" /></svg>;
    case 'user':
      return <svg {...common}><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></svg>;
    case 'x':
      return <svg {...common}><path d="m6 6 12 12M18 6 6 18" /></svg>;
  }
}
