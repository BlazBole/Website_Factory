import { eq } from 'drizzle-orm';
import { closeDatabase, db } from './client.js';
import { companies, sites } from './schema.js';
import { generateSiteForCompany } from '../services/generation-service.js';

const samples = [
  {
    legalName: 'Studio Bilanca, Ana Novak s.p.',
    displayName: 'Studio Bilanca',
    registrationNumber: 'MVP-100001',
    niche: 'accounting',
    email: 'info@example.si',
    phone: '+386 40 000 001',
    addressLine1: 'Glavna ulica 10',
    postalCode: '1000',
    city: 'Ljubljana',
    theme: 'slate',
  },
  {
    legalName: 'Elektro Kovač, Miha Kovač s.p.',
    displayName: 'Elektro Kovač',
    registrationNumber: 'MVP-100002',
    niche: 'electrician',
    email: 'elektro@example.si',
    phone: '+386 40 000 002',
    addressLine1: 'Obrtna cesta 4',
    postalCode: '3000',
    city: 'Celje',
    theme: 'emerald',
  },
  {
    legalName: 'Frizerski studio Maja, Maja Horvat s.p.',
    displayName: 'Frizerski studio Maja',
    registrationNumber: 'MVP-100003',
    niche: 'hairdresser',
    email: 'maja@example.si',
    phone: '+386 40 000 003',
    addressLine1: 'Trg svobode 8',
    postalCode: '2000',
    city: 'Maribor',
    theme: 'warm',
  },
] as const;

async function seed(): Promise<void> {
  for (const sample of samples) {
    const existingRows = await db
      .select()
      .from(companies)
      .where(eq(companies.registrationNumber, sample.registrationNumber))
      .limit(1);

    let companyId = existingRows[0]?.id;

    if (!companyId) {
      const rows = await db
        .insert(companies)
        .values({
          legalName: sample.legalName,
          displayName: sample.displayName,
          registrationNumber: sample.registrationNumber,
          niche: sample.niche,
          nicheConfidence: '1',
          nicheSource: 'manual',
          nicheReason: 'Testna niša je določena v seed podatkih.',
          classifiedAt: new Date(),
          status: 'QUALIFIED',
          email: sample.email,
          phone: sample.phone,
          addressLine1: sample.addressLine1,
          postalCode: sample.postalCode,
          city: sample.city,
          countryCode: 'SI',
          source: 'seed',
          sourcePayload: {},
        })
        .returning({ id: companies.id });
      companyId = rows[0]?.id;
    }

    if (!companyId) throw new Error(`Could not seed ${sample.legalName}`);

    const siteRows = await db.select({ id: sites.id }).from(sites).where(eq(sites.companyId, companyId));
    if (siteRows.length === 0) {
      await generateSiteForCompany(companyId, { provider: 'mock', theme: sample.theme });
    }
  }

  console.log('Seed completed.');
}

seed()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
