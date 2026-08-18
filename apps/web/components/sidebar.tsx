'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/admin', label: 'Nadzorna plošča', exact: true },
  { href: '/admin/registry', label: 'OPSI register' },
  { href: '/admin/companies', label: 'Podjetja' },
  { href: '/admin/generation-jobs', label: 'Batch generiranje' },
  { href: '/admin/sites', label: 'Demo strani' },
];

export function Sidebar() {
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

      <div className="sidebar-footer">
        <span className="status-dot" />
        Lokalni MVP
      </div>
    </aside>
  );
}
