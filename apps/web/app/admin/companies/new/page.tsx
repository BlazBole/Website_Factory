import Link from 'next/link';
import { CompanyForm } from '@/components/company-form';
import { getMetadataData } from '@/lib/api';
import { createCompanyAction } from '../../actions';

export const dynamic = 'force-dynamic';

export default async function NewCompanyPage() {
  const metadata = await getMetadataData();

  return (
    <div className="page-stack page-narrow">
      <header className="page-header">
        <div>
          <Link className="back-link" href="/admin/companies">← Nazaj na podjetja</Link>
          <p className="eyebrow">Nov zapis</p>
          <h1>Dodaj podjetje</h1>
          <p>Za prvi test vnesi le pravno ime, nišo in kraj. Ostalo lahko dopolniš pozneje.</p>
        </div>
      </header>

      <CompanyForm action={createCompanyAction} metadata={metadata} submitLabel="Ustvari podjetje" />
    </div>
  );
}
