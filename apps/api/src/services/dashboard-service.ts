import type { Dashboard } from '@website-factory/contracts';
import { count, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import { mapCompany } from '../db/mappers.js';
import { companies, generations, sites } from '../db/schema.js';

export async function getDashboard(): Promise<Dashboard> {
  const [
    companyCountRows,
    generatedSiteCountRows,
    publishedSiteCountRows,
    generationCountRows,
    failedGenerationCountRows,
    costRows,
    recentRows,
  ] = await Promise.all([
    db.select({ value: count() }).from(companies),
    db.select({ value: count() }).from(sites).where(inArray(sites.status, ['GENERATED', 'PUBLISHED'])),
    db.select({ value: count() }).from(sites).where(eq(sites.status, 'PUBLISHED')),
    db.select({ value: count() }).from(generations),
    db.select({ value: count() }).from(generations).where(eq(generations.status, 'FAILED')),
    db
      .select({ value: sql<string>`coalesce(sum(${generations.estimatedCostUsd}), 0)` })
      .from(generations)
      .where(eq(generations.status, 'SUCCEEDED')),
    db.select().from(companies).orderBy(desc(companies.createdAt)).limit(6),
  ]);

  return {
    companies: companyCountRows[0]?.value ?? 0,
    generatedSites: generatedSiteCountRows[0]?.value ?? 0,
    publishedSites: publishedSiteCountRows[0]?.value ?? 0,
    generations: generationCountRows[0]?.value ?? 0,
    failedGenerations: failedGenerationCountRows[0]?.value ?? 0,
    estimatedAiCostUsd: Number(costRows[0]?.value ?? 0),
    recentCompanies: recentRows.map(mapCompany),
  };
}
