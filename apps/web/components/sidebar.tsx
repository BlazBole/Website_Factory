'use client';

import type { AdminUser } from '@website-factory/contracts';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/app/auth/actions';

type IconName =
  | 'dashboard'
  | 'database'
  | 'companies'
  | 'sparkles'
  | 'globe'
  | 'shield'
  | 'users'
  | 'profile';

type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: IconName;
  exact?: boolean;
};

const sections: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Aplikacija',
    items: [
      { href: '/admin', label: 'Nadzorna plošča', description: 'Pregled sistema', icon: 'dashboard', exact: true },
      { href: '/admin/registry', label: 'OPSI register', description: 'Sinhronizacija PRS', icon: 'database' },
      { href: '/admin/companies', label: 'Podjetja', description: 'Register in leadi', icon: 'companies' },
      { href: '/admin/generation-jobs', label: 'Generiranje', description: 'Batch opravila', icon: 'sparkles' },
      { href: '/admin/sites', label: 'Demo strani', description: 'Predogledi in export', icon: 'globe' },
    ],
  },
  {
    label: 'Zaledje in varnost',
    items: [
      { href: '/admin/audit', label: 'Audit dnevnik', description: 'Varnost in dostopi', icon: 'shield' },
      { href: '/admin/users', label: 'Administratorji', description: 'Dostopi in seje', icon: 'users' },
      { href: '/admin/account', label: 'Moj profil', description: 'Geslo in naprave', icon: 'profile' },
    ],
  },
];

function Icon({ name }: { name: IconName }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  if (name === 'dashboard') return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="4" rx="2"/><rect x="14" y="11" width="7" height="10" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/></svg>;
  if (name === 'database') return <svg {...common}><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg>;
  if (name === 'companies') return <svg {...common}><path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M16 9h2a2 2 0 0 1 2 2v10M8 7h4M8 11h4M8 15h4M8 19h4"/></svg>;
  if (name === 'sparkles') return <svg {...common}><path d="m12 3 1.3 3.7L17 8l-3.7 1.3L12 13l-1.3-3.7L7 8l3.7-1.3L12 3Z"/><path d="m18.5 13 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2ZM5 14l.9 2.6L8.5 17l-2.6.9L5 20.5l-.9-2.6L1.5 17l2.6-.9L5 14Z"/></svg>;
  if (name === 'globe') return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>;
  if (name === 'shield') return <svg {...common}><path d="M12 3 4.5 6v5.2c0 4.7 3 8.1 7.5 9.8 4.5-1.7 7.5-5.1 7.5-9.8V6L12 3Z"/><path d="m9 12 2 2 4-4"/></svg>;
  if (name === 'users') return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
  return <svg {...common}><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg>;
}

function initials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'AD';
}

export function Sidebar({ user }: { user: AdminUser }) {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <Link className="brand" href="/admin">
        <span className="brand-mark">WF</span>
        <span>
          <strong>Website Factory</strong>
          <small>Operations Console</small>
        </span>
      </Link>

      <div className="sidebar-scroll">
        <nav className="sidebar-nav" aria-label="Administracija">
          {sections.map((section) => (
            <div className="nav-section" key={section.label}>
              <p className="nav-section-label">{section.label}</p>
              <div className="nav-section-items">
                {section.items.map((link) => {
                  const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
                  return (
                    <Link className={active ? 'nav-link active' : 'nav-link'} href={link.href} key={link.href}>
                      <span className="nav-icon"><Icon name={link.icon} /></span>
                      <span className="nav-copy">
                        <strong>{link.label}</strong>
                        <small>{link.description}</small>
                      </span>
                      <span className="nav-active-dot" aria-hidden="true" />
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="sidebar-account">
        <div className="account-avatar">{initials(user.fullName)}</div>
        <div className="account-copy">
          <strong>{user.fullName}</strong>
          <small>{user.email}</small>
        </div>
        <form action={logoutAction}>
          <button className="sidebar-logout" type="submit" title="Odjava" aria-label="Odjava">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 17l5-5-5-5M15 12H3"/><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/>
            </svg>
          </button>
        </form>
      </div>
    </aside>
  );
}
