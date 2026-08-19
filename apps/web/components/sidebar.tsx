'use client';

import type { AdminUser } from '@website-factory/contracts';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/app/auth/actions';

const links = [
  { href: '/admin', label: 'Nadzorna plošča', exact: true },
  { href: '/admin/registry', label: 'OPSI register' },
  { href: '/admin/companies', label: 'Podjetja' },
  { href: '/admin/generation-jobs', label: 'Batch generiranje' },
  { href: '/admin/sites', label: 'Demo strani' },
  { href: '/admin/users', label: 'Administratorji' },
  { href: '/admin/account', label: 'Moj račun' },
];

export function Sidebar({ user }: { user: AdminUser }) {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <Link className="brand" href="/admin">
        <span className="brand-mark">WF</span>
        <span>
          <strong>Website Factory</strong>
          <small>Registry MVP</small>
        </span>
      </Link>

      <nav className="sidebar-nav" aria-label="Administracija">
        {links.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          return (
            <Link className={active ? 'nav-link active' : 'nav-link'} href={link.href} key={link.href}>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-account">
        <strong>{user.fullName}</strong>
        <small>{user.email}</small>
        <form action={logoutAction}>
          <button className="sidebar-logout" type="submit">Odjava</button>
        </form>
      </div>
    </aside>
  );
}
