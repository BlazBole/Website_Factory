import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { ApiError, getCurrentAdminData } from '@/lib/api';
import type { AdminUser } from '@website-factory/contracts';

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  let user: AdminUser;
  try {
    user = await getCurrentAdminData();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect('/auth/login');
    throw error;
  }

  return (
    <div className="admin-shell">
      <Sidebar user={user} />
      <main className="admin-main">{children}</main>
    </div>
  );
}
