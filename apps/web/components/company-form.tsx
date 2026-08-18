import type { Company, Metadata } from '@website-factory/contracts';
import {
  companyStatusLabels,
  nicheLabels,
} from '@/lib/labels';
import { SubmitButton } from './submit-button';

type CompanyFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  metadata: Metadata;
  company?: Company;
  submitLabel: string;
};

export function CompanyForm({ action, metadata, company, submitLabel }: CompanyFormProps) {
  return (
    <form action={action} className="card form-card">
      <div className="form-grid">
        <label className="field field-span-2">
          <span>Pravno ime *</span>
          <input name="legalName" required defaultValue={company?.legalName ?? ''} />
        </label>

        <label className="field">
          <span>Prikazno ime</span>
          <input name="displayName" defaultValue={company?.displayName ?? ''} />
        </label>

        <label className="field">
          <span>Registrska / matična številka</span>
          <input name="registrationNumber" defaultValue={company?.registrationNumber ?? ''} />
        </label>

        <label className="field">
          <span>Davčna številka</span>
          <input name="taxNumber" defaultValue={company?.taxNumber ?? ''} />
        </label>

        <label className="field">
          <span>Niša</span>
          <select name="niche" defaultValue={company?.niche ?? 'generic'}>
            {metadata.niches.map((niche) => (
              <option key={niche} value={niche}>
                {nicheLabels[niche]}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Status lead-a</span>
          <select name="status" defaultValue={company?.status ?? 'NEW'}>
            {metadata.companyStatuses.map((status) => (
              <option key={status} value={status}>
                {companyStatusLabels[status]}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>E-pošta</span>
          <input name="email" type="email" defaultValue={company?.email ?? ''} />
        </label>

        <label className="field">
          <span>Telefon</span>
          <input name="phone" defaultValue={company?.phone ?? ''} />
        </label>

        <label className="field field-span-2">
          <span>Obstoječa spletna stran</span>
          <input
            name="websiteUrl"
            type="url"
            placeholder="https://..."
            defaultValue={company?.websiteUrl ?? ''}
          />
        </label>

        <label className="field field-span-2">
          <span>Naslov</span>
          <input name="addressLine1" defaultValue={company?.addressLine1 ?? ''} />
        </label>

        <label className="field">
          <span>Poštna številka</span>
          <input name="postalCode" defaultValue={company?.postalCode ?? ''} />
        </label>

        <label className="field">
          <span>Kraj</span>
          <input name="city" defaultValue={company?.city ?? ''} />
        </label>

        <label className="field">
          <span>Država</span>
          <input name="countryCode" maxLength={2} defaultValue={company?.countryCode ?? 'SI'} />
        </label>

        <label className="field">
          <span>Vir</span>
          <input name="source" defaultValue={company?.source ?? 'manual'} />
        </label>

        <label className="field field-span-2">
          <span>Opombe</span>
          <textarea name="notes" rows={5} defaultValue={company?.notes ?? ''} />
        </label>
      </div>

      <div className="form-actions">
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
