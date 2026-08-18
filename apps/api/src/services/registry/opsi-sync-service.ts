import type { OpsiImportOverview, OpsiSyncJob, StartOpsiSyncInput } from '@website-factory/contracts';
import { and, count, desc, eq, inArray, notExists } from 'drizzle-orm';
import { config } from '../../config.js';
import { db, pool } from '../../db/client.js';
import { mapOpsiSyncJob } from '../../db/mappers.js';
import { companies, opsiSyncJobs, sites, type OpsiSyncJobRow } from '../../db/schema.js';
import { streamUtf16Csv } from './csv-parser.js';
import { classifyNicheByRules } from './niche-classifier.js';
import { mapOpsiHeaders, normalizeOpsiRow, type NormalizedOpsiCompany } from './opsi-normalizer.js';

const activeStatuses = ['QUEUED', 'DOWNLOADING', 'IMPORTING', 'FINALIZING'] as const;
const runningJobs = new Set<string>();
const controllers = new Map<string, AbortController>();

type PreparedCompany = NormalizedOpsiCompany & {
  niche: ReturnType<typeof classifyNicheByRules>;
};

type BatchResult = { inserted: number; updated: number; skipped: number };

async function getActiveJobRow(): Promise<OpsiSyncJobRow | null> {
  const rows = await db
    .select()
    .from(opsiSyncJobs)
    .where(inArray(opsiSyncJobs.status, [...activeStatuses]))
    .orderBy(desc(opsiSyncJobs.createdAt))
    .limit(1);
  return rows[0] ?? null;
}

export async function getOpsiSyncJob(id: string): Promise<OpsiSyncJob | null> {
  const rows = await db.select().from(opsiSyncJobs).where(eq(opsiSyncJobs.id, id)).limit(1);
  return rows[0] ? mapOpsiSyncJob(rows[0]) : null;
}

export async function getOpsiImportOverview(): Promise<OpsiImportOverview> {
  const [latestRows, totalRows, activeRows, inactiveRows, withoutSiteRows] = await Promise.all([
    db.select().from(opsiSyncJobs).orderBy(desc(opsiSyncJobs.createdAt)).limit(1),
    db.select({ value: count() }).from(companies).where(eq(companies.source, 'opsi_prs')),
    db
      .select({ value: count() })
      .from(companies)
      .where(and(eq(companies.source, 'opsi_prs'), eq(companies.sourceActive, true))),
    db
      .select({ value: count() })
      .from(companies)
      .where(and(eq(companies.source, 'opsi_prs'), eq(companies.sourceActive, false))),
    db
      .select({ value: count() })
      .from(companies)
      .where(
        and(
          eq(companies.source, 'opsi_prs'),
          eq(companies.sourceActive, true),
          notExists(db.select({ id: sites.id }).from(sites).where(eq(sites.companyId, companies.id))),
        ),
      ),
  ]);

  return {
    source: {
      code: 'opsi_prs',
      label: 'OPSI – Poslovni register Slovenije (CSV)',
      datasetUrl: config.OPSI_PRS_CSV_URL,
      note: 'Javni UTF-16 CSV se pretočno prenese in z UPSERT postopkom sinhronizira v PostgreSQL.',
    },
    latestSyncJob: latestRows[0] ? mapOpsiSyncJob(latestRows[0]) : null,
    importedCompanyCount: totalRows[0]?.value ?? 0,
    activeCompanyCount: activeRows[0]?.value ?? 0,
    inactiveCompanyCount: inactiveRows[0]?.value ?? 0,
    companiesWithoutDemoCount: withoutSiteRows[0]?.value ?? 0,
  };
}

export async function startOpsiSync(_input: StartOpsiSyncInput): Promise<OpsiSyncJob> {
  const active = await getActiveJobRow();
  if (active) return mapOpsiSyncJob(active);

  try {
    const rows = await db
      .insert(opsiSyncJobs)
      .values({ status: 'QUEUED', sourceUrl: config.OPSI_PRS_CSV_URL })
      .returning();
    const row = rows[0];
    if (!row) throw new Error('OPSI_SYNC_JOB_CREATE_FAILED');
    queueOpsiSync(row.id);
    return mapOpsiSyncJob(row);
  } catch (error) {
    const databaseError = error as { code?: string };
    if (databaseError.code === '23505') {
      const existing = await getActiveJobRow();
      if (existing) return mapOpsiSyncJob(existing);
    }
    throw error;
  }
}

export async function cancelOpsiSync(id: string): Promise<OpsiSyncJob | null> {
  const currentRows = await db.select().from(opsiSyncJobs).where(eq(opsiSyncJobs.id, id)).limit(1);
  const current = currentRows[0];
  if (!current) return null;

  const rows = await db
    .update(opsiSyncJobs)
    .set(
      current.status === 'QUEUED'
        ? { cancelRequested: true, status: 'CANCELLED', completedAt: new Date() }
        : { cancelRequested: true },
    )
    .where(eq(opsiSyncJobs.id, id))
    .returning();
  controllers.get(id)?.abort();
  return rows[0] ? mapOpsiSyncJob(rows[0]) : null;
}

function queueOpsiSync(jobId: string): void {
  if (runningJobs.has(jobId)) return;
  setImmediate(() => void runOpsiSync(jobId));
}

function placeholders(rowCount: number, columnCount: number): string {
  return Array.from({ length: rowCount }, (_unused, rowIndex) => {
    const offset = rowIndex * columnCount;
    const row = Array.from({ length: columnCount }, (_column, columnIndex) => `$${offset + columnIndex + 1}`);
    return `(${row.join(',')})`;
  }).join(',');
}

async function upsertBatch(
  jobId: string,
  batch: PreparedCompany[],
  seenAt: Date,
): Promise<BatchResult> {
  const unique = new Map<string, PreparedCompany>();
  let skipped = 0;
  for (const item of batch) {
    if (!item.registrationNumber) {
      skipped += 1;
      continue;
    }
    if (unique.has(item.registrationNumber)) skipped += 1;
    unique.set(item.registrationNumber, item);
  }

  const items = [...unique.values()];
  if (items.length === 0) return { inserted: 0, updated: 0, skipped };

  const registrationNumbers = items.map((item) => item.registrationNumber);
  const existingResult = await pool.query<{ registration_number: string }>(
    'SELECT registration_number FROM companies WHERE registration_number = ANY($1::text[])',
    [registrationNumbers],
  );
  const existing = new Set(existingResult.rows.map((row) => row.registration_number));

  const columns = [
    'registration_number',
    'source_id',
    'legal_name',
    'display_name',
    'hseid',
    'organization_form',
    'registration_authority',
    'street',
    'house_number',
    'house_number_addition',
    'settlement',
    'postal_code',
    'post_office',
    'city',
    'address_line_1',
    'country_code',
    'is_branch',
    'source',
    'source_payload',
    'source_active',
    'source_last_seen_at',
    'source_removed_at',
    'source_sync_id',
    'source_row_hash',
    'imported_at',
    'niche',
    'niche_confidence',
    'niche_source',
    'niche_reason',
    'classified_at',
  ] as const;

  const parameters: unknown[] = [];
  for (const item of items) {
    parameters.push(
      item.registrationNumber,
      item.sourceId,
      item.legalName,
      item.displayName,
      item.hseid,
      item.organizationForm,
      item.registrationAuthority,
      item.street,
      item.houseNumber,
      item.houseNumberAddition,
      item.settlement,
      item.postalCode,
      item.postOffice,
      item.city,
      item.addressLine1,
      item.countryCode,
      item.isBranch,
      'opsi_prs',
      JSON.stringify(item.sourcePayload),
      true,
      seenAt,
      null,
      jobId,
      item.rowHash,
      seenAt,
      item.niche.niche,
      item.niche.confidence,
      item.niche.source,
      item.niche.reason,
      seenAt,
    );
  }

  const query = `
    INSERT INTO companies (${columns.join(',')})
    VALUES ${placeholders(items.length, columns.length)}
    ON CONFLICT (registration_number) WHERE registration_number IS NOT NULL
    DO UPDATE SET
      source = 'opsi_prs',
      source_id = EXCLUDED.source_id,
      legal_name = EXCLUDED.legal_name,
      display_name = EXCLUDED.display_name,
      hseid = EXCLUDED.hseid,
      organization_form = EXCLUDED.organization_form,
      registration_authority = EXCLUDED.registration_authority,
      street = EXCLUDED.street,
      house_number = EXCLUDED.house_number,
      house_number_addition = EXCLUDED.house_number_addition,
      settlement = EXCLUDED.settlement,
      postal_code = EXCLUDED.postal_code,
      post_office = EXCLUDED.post_office,
      city = EXCLUDED.city,
      address_line_1 = EXCLUDED.address_line_1,
      country_code = EXCLUDED.country_code,
      is_branch = EXCLUDED.is_branch,
      source_payload = EXCLUDED.source_payload,
      source_active = true,
      source_last_seen_at = EXCLUDED.source_last_seen_at,
      source_removed_at = NULL,
      source_sync_id = EXCLUDED.source_sync_id,
      source_row_hash = EXCLUDED.source_row_hash,
      imported_at = COALESCE(companies.imported_at, EXCLUDED.imported_at),
      niche = CASE WHEN companies.niche_source IN ('rules', 'fallback') THEN EXCLUDED.niche ELSE companies.niche END,
      niche_confidence = CASE WHEN companies.niche_source IN ('rules', 'fallback') THEN EXCLUDED.niche_confidence ELSE companies.niche_confidence END,
      niche_source = CASE WHEN companies.niche_source IN ('rules', 'fallback') THEN EXCLUDED.niche_source ELSE companies.niche_source END,
      niche_reason = CASE WHEN companies.niche_source IN ('rules', 'fallback') THEN EXCLUDED.niche_reason ELSE companies.niche_reason END,
      classified_at = CASE WHEN companies.niche_source IN ('rules', 'fallback') THEN EXCLUDED.classified_at ELSE companies.classified_at END,
      updated_at = now()
  `;
  await pool.query(query, parameters);

  const updated = items.filter((item) => existing.has(item.registrationNumber)).length;
  return { inserted: items.length - updated, updated, skipped };
}

async function cancellationRequested(jobId: string): Promise<boolean> {
  const rows = await db
    .select({ cancelRequested: opsiSyncJobs.cancelRequested })
    .from(opsiSyncJobs)
    .where(eq(opsiSyncJobs.id, jobId))
    .limit(1);
  return rows[0]?.cancelRequested ?? true;
}

async function deactivateMissingCompanies(jobId: string): Promise<number> {
  const result = await pool.query<{ count: string }>(
    `
      WITH changed AS (
        UPDATE companies
        SET source_active = false,
            source_removed_at = now(),
            updated_at = now()
        WHERE source = 'opsi_prs'
          AND source_active = true
          AND source_sync_id IS DISTINCT FROM $1::uuid
        RETURNING 1
      )
      SELECT count(*)::text AS count FROM changed
    `,
    [jobId],
  );
  return Number(result.rows[0]?.count ?? 0);
}

async function runOpsiSync(jobId: string): Promise<void> {
  if (runningJobs.has(jobId)) return;
  runningJobs.add(jobId);
  const controller = new AbortController();
  controllers.set(jobId, controller);
  const timeout = setTimeout(() => controller.abort(), config.OPSI_IMPORT_TIMEOUT_MS);

  try {
    const claimed = await db
      .update(opsiSyncJobs)
      .set({
        status: 'DOWNLOADING',
        downloadedBytes: 0,
        processedRows: 0,
        insertedCount: 0,
        updatedCount: 0,
        skippedCount: 0,
        failedCount: 0,
        deactivatedCount: 0,
        lastCompanyName: null,
        errorMessage: null,
        startedAt: new Date(),
        completedAt: null,
      })
      .where(
        and(
          eq(opsiSyncJobs.id, jobId),
          inArray(opsiSyncJobs.status, [...activeStatuses]),
          eq(opsiSyncJobs.cancelRequested, false),
        ),
      )
      .returning();
    if (!claimed[0]) return;

    const response = await fetch(config.OPSI_PRS_CSV_URL, {
      headers: {
        accept: 'text/csv,*/*;q=0.1',
        'user-agent': config.OPSI_IMPORT_USER_AGENT,
        'cache-control': 'no-cache',
      },
      redirect: 'follow',
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`OPSI_DOWNLOAD_HTTP_${response.status}`);
    if (!response.body) throw new Error('OPSI_DOWNLOAD_EMPTY_BODY');

    const contentLengthHeader = response.headers.get('content-length');
    const parsedContentLength = contentLengthHeader ? Number(contentLengthHeader) : null;
    const contentLength =
      parsedContentLength !== null && Number.isSafeInteger(parsedContentLength) && parsedContentLength >= 0
        ? parsedContentLength
        : null;
    await db
      .update(opsiSyncJobs)
      .set({
        sourceUrl: response.url || config.OPSI_PRS_CSV_URL,
        sourceEtag: response.headers.get('etag'),
        sourceLastModified: response.headers.get('last-modified'),
        sourceContentLength: contentLength,
      })
      .where(eq(opsiSyncJobs.id, jobId));

    let headerIndexes: ReturnType<typeof mapOpsiHeaders> | null = null;
    let processedRows = 0;
    let insertedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;
    let failedCount = 0;
    let lastCompanyName: string | null = null;
    let batch: PreparedCompany[] = [];
    const seenAt = new Date();

    const flush = async (downloadedBytes: number): Promise<void> => {
      if (batch.length === 0) return;
      const result = await upsertBatch(jobId, batch, seenAt);
      insertedCount += result.inserted;
      updatedCount += result.updated;
      skippedCount += result.skipped;
      batch = [];
      await db
        .update(opsiSyncJobs)
        .set({
          status: 'IMPORTING',
          downloadedBytes,
          processedRows,
          insertedCount,
          updatedCount,
          skippedCount,
          failedCount,
          lastCompanyName,
        })
        .where(eq(opsiSyncJobs.id, jobId));
      if (await cancellationRequested(jobId)) controller.abort();
    };

    let latestDownloadedBytes = 0;
    for await (const chunk of streamUtf16Csv(response.body)) {
      latestDownloadedBytes = chunk.downloadedBytes;
      for (const row of chunk.rows) {
        if (!headerIndexes) {
          headerIndexes = mapOpsiHeaders(row);
          continue;
        }
        processedRows += 1;
        try {
          const normalized = normalizeOpsiRow(row, headerIndexes);
          if (!normalized) {
            skippedCount += 1;
            continue;
          }
          const niche = classifyNicheByRules(normalized);
          batch.push({ ...normalized, niche });
          lastCompanyName = normalized.legalName;
        } catch {
          failedCount += 1;
        }

        if (batch.length >= config.OPSI_IMPORT_BATCH_SIZE) {
          await flush(chunk.downloadedBytes);
        }
      }
    }

    await flush(latestDownloadedBytes);
    if (await cancellationRequested(jobId)) {
      await db
        .update(opsiSyncJobs)
        .set({ status: 'CANCELLED', completedAt: new Date(), errorMessage: null })
        .where(eq(opsiSyncJobs.id, jobId));
      return;
    }

    if (processedRows < config.OPSI_MIN_EXPECTED_ROWS) {
      throw new Error(
        `OPSI_ROW_COUNT_BELOW_SAFETY_THRESHOLD:${processedRows}/${config.OPSI_MIN_EXPECTED_ROWS}`,
      );
    }

    await db.update(opsiSyncJobs).set({ status: 'FINALIZING' }).where(eq(opsiSyncJobs.id, jobId));
    const deactivatedCount = await deactivateMissingCompanies(jobId);
    await db
      .update(opsiSyncJobs)
      .set({
        status: 'SUCCEEDED',
        downloadedBytes: latestDownloadedBytes,
        processedRows,
        insertedCount,
        updatedCount,
        skippedCount,
        failedCount,
        deactivatedCount,
        lastCompanyName,
        completedAt: new Date(),
      })
      .where(eq(opsiSyncJobs.id, jobId));
  } catch (error) {
    const cancelled = await cancellationRequested(jobId).catch(() => false);
    await db
      .update(opsiSyncJobs)
      .set({
        status: cancelled ? 'CANCELLED' : 'FAILED',
        errorMessage: cancelled
          ? null
          : (error instanceof Error ? error.message : 'Neznana napaka pri OPSI sinhronizaciji').slice(0, 10_000),
        completedAt: new Date(),
      })
      .where(eq(opsiSyncJobs.id, jobId));
  } finally {
    clearTimeout(timeout);
    controllers.delete(jobId);
    runningJobs.delete(jobId);
  }
}

export async function resumeOpsiSyncJobs(): Promise<void> {
  const active = await getActiveJobRow();
  if (active) queueOpsiSync(active.id);
}
