import type {
  CompanyStatus,
  ContentProvider,
  GenerateSiteInput,
  Generation,
  NicheClassificationMode,
  Site,
  Theme,
  ThemeSelection,
} from '@website-factory/contracts';
import { resolveWebsiteExperience, resolveWebsiteTheme } from '@website-factory/contracts';
import { and, eq, inArray } from 'drizzle-orm';
import { config } from '../config.js';
import { db } from '../db/client.js';
import { mapCompany, mapGeneration, mapSite } from '../db/mappers.js';
import { companies, generations, sites, type CompanyRow } from '../db/schema.js';
import { estimateOpenAiCostUsd } from '../lib/cost.js';
import { slugify } from '../lib/slug.js';
import { createContentProvider } from './content/index.js';
import { classifyNiche, type NicheClassification } from './registry/niche-classifier.js';

const promptVersion = 'website-copy-v3-experience-aware';

export type GenerateSiteResult = {
  site: Site;
  generation: Generation;
};

async function uniqueSlug(baseValue: string, companyId: string): Promise<string> {
  const base = slugify(baseValue);
  const candidates = [base, `${base}-${companyId.slice(0, 8)}`];

  for (const candidate of candidates) {
    const rows = await db.select({ id: sites.id }).from(sites).where(eq(sites.slug, candidate)).limit(1);
    if (rows.length === 0) return candidate;
  }

  return `${base}-${companyId.slice(0, 8)}-${Date.now().toString(36)}`;
}

function safeCompanyStatus(current: CompanyStatus): CompanyStatus {
  if (['CONTACTED', 'WON', 'LOST'].includes(current)) return current;
  return 'CONTENT_READY';
}

type ClassifiedCompany = {
  row: CompanyRow;
  classification: NicheClassification;
};

async function classifyCompanyRow(
  row: CompanyRow,
  mode: NicheClassificationMode,
): Promise<ClassifiedCompany> {
  if (row.nicheSource === 'manual' && row.niche !== 'generic' && mode !== 'openai') {
    return {
      row,
      classification: {
        niche: row.niche as NicheClassification['niche'],
        confidence: Number(row.nicheConfidence),
        source: 'manual',
        reason: row.nicheReason ?? 'Niša je bila ročno določena.',
        model: null,
        inputTokens: 0,
        outputTokens: 0,
      },
    };
  }

  const classification = await classifyNiche(row, mode);
  const updatedRows = await db
    .update(companies)
    .set({
      niche: classification.niche,
      nicheConfidence: classification.confidence.toFixed(4),
      nicheSource: classification.source,
      nicheReason: classification.reason,
      classifiedAt: new Date(),
    })
    .where(eq(companies.id, row.id))
    .returning();
  return { row: updatedRows[0] ?? row, classification };
}

export async function generateSiteForCompany(
  companyId: string,
  input: GenerateSiteInput = {},
): Promise<GenerateSiteResult> {
  const companyRows = await db.select().from(companies).where(eq(companies.id, companyId)).limit(1);
  const initialCompanyRow = companyRows[0];
  if (!initialCompanyRow) throw new Error('COMPANY_NOT_FOUND');

  const providerName: ContentProvider = input.provider ?? config.CONTENT_PROVIDER;
  if (providerName === 'openai' && !config.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY ni nastavljen. Za test uporabi ponudnika mock.');
  }

  const classificationMode: NicheClassificationMode = input.classificationMode ?? 'hybrid';
  const classified = await classifyCompanyRow(initialCompanyRow, classificationMode);
  const companyRow = classified.row;
  const existingSiteRows = await db.select().from(sites).where(eq(sites.companyId, companyId)).limit(1);
  const existingSite = existingSiteRows[0] ?? null;
  const company = mapCompany(companyRow);
  const themeSelection: ThemeSelection =
    input.theme ?? ((existingSite?.theme as Theme | undefined) ?? 'auto');
  const theme: Theme = resolveWebsiteTheme(company.niche, themeSelection);
  const experience = resolveWebsiteExperience(company.niche);
  const expectedModel = providerName === 'mock' ? 'deterministic-template-v3' : config.OPENAI_MODEL;
  const requestPayload = {
    companyFacts: {
      legalName: company.legalName,
      displayName: company.displayName,
      niche: company.niche,
      nicheSource: company.nicheSource,
      city: company.city,
      addressLine1: company.addressLine1,
      organizationForm: company.organizationForm,
      countryCode: company.countryCode,
    },
    theme,
    themeSelection,
    experience,
    classificationMode,
    classification: {
      niche: classified.classification.niche,
      confidence: classified.classification.confidence,
      source: classified.classification.source,
      reason: classified.classification.reason,
      model: classified.classification.model,
      inputTokens: classified.classification.inputTokens,
      outputTokens: classified.classification.outputTokens,
    },
  };

  const generationRows = await db
    .insert(generations)
    .values({
      companyId,
      provider: providerName,
      model: expectedModel,
      promptVersion,
      status: 'RUNNING',
      requestPayload,
    })
    .returning();

  const generationRow = generationRows[0];
  if (!generationRow) throw new Error('Generation insert did not return a row.');

  try {
    const provider = createContentProvider(providerName);
    const result = await provider.generate({ company, theme, experience });
    const totalInputTokens = result.usage.inputTokens + classified.classification.inputTokens;
    const totalOutputTokens = result.usage.outputTokens + classified.classification.outputTokens;
    const estimatedCostUsd = estimateOpenAiCostUsd(totalInputTokens, totalOutputTokens);

    const slug = existingSite?.slug ?? (await uniqueSlug(company.displayName ?? company.legalName, companyId));
    const generatedAt = new Date();

    const saved = await db.transaction(async (tx) => {
      const currentSiteRows = await tx.select().from(sites).where(eq(sites.companyId, companyId)).limit(1);
      const currentSite = currentSiteRows[0] ?? null;

      const siteRows = currentSite
        ? await tx
            .update(sites)
            .set({
              theme,
              status: 'GENERATED',
              content: result.content,
              provider: result.provider,
              model: result.model,
              generatedAt,
              publishedAt: null,
            })
            .where(eq(sites.id, currentSite.id))
            .returning()
        : await tx
            .insert(sites)
            .values({
              companyId,
              slug,
              theme,
              status: 'GENERATED',
              content: result.content,
              provider: result.provider,
              model: result.model,
              generatedAt,
            })
            .returning();

      const siteRow = siteRows[0];
      if (!siteRow) throw new Error('Site upsert did not return a row.');

      const completedGenerationRows = await tx
        .update(generations)
        .set({
          siteId: siteRow.id,
          provider: result.provider,
          model: result.model,
          status: 'SUCCEEDED',
          inputTokens: totalInputTokens,
          outputTokens: totalOutputTokens,
          estimatedCostUsd: estimatedCostUsd.toFixed(8),
          responsePayload: result.content,
          completedAt: generatedAt,
        })
        .where(eq(generations.id, generationRow.id))
        .returning();

      await tx
        .update(companies)
        .set({ status: safeCompanyStatus(company.status) })
        .where(
          and(
            eq(companies.id, companyId),
            inArray(companies.status, ['NEW', 'QUALIFIED', 'CONTENT_READY', 'READY_FOR_OUTREACH']),
          ),
        );

      const completedGeneration = completedGenerationRows[0];
      if (!completedGeneration) throw new Error('Generation update did not return a row.');
      return { siteRow, completedGeneration };
    });

    return {
      site: mapSite(saved.siteRow),
      generation: mapGeneration(saved.completedGeneration),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown generation error';
    await db
      .update(generations)
      .set({
        status: 'FAILED',
        errorMessage: message.slice(0, 10_000),
        completedAt: new Date(),
      })
      .where(eq(generations.id, generationRow.id));
    throw error;
  }
}
