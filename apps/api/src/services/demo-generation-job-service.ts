import type {
  DemoGenerationJob,
  DemoGenerationJobDetail,
  GenerationCompanyFilter,
  StartDemoGenerationJobInput,
} from '@website-factory/contracts';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { config } from '../config.js';
import { db, pool } from '../db/client.js';
import { mapDemoGenerationItem, mapDemoGenerationJob } from '../db/mappers.js';
import {
  companies,
  demoGenerationItems,
  demoGenerationJobs,
  sites,
  type DemoGenerationItemRow,
  type DemoGenerationJobRow,
} from '../db/schema.js';
import { generateSiteForCompany } from './generation-service.js';

const activeStatuses = ['QUEUED', 'RUNNING'] as const;
const runningJobs = new Set<string>();

type SqlFilter = { clause: string; parameters: unknown[] };

function buildFilterSql(filter: GenerationCompanyFilter, regenerateExisting: boolean): SqlFilter {
  const conditions: string[] = [];
  const parameters: unknown[] = [];
  const add = (condition: string, value?: unknown): void => {
    if (value === undefined) {
      conditions.push(condition);
      return;
    }
    parameters.push(value);
    conditions.push(condition.replace('?', `$${parameters.length + 1}`));
  };

  if (filter.source) add('c.source = ?', filter.source);
  if (filter.status) add('c.status = ?', filter.status);
  if (filter.niche) add('c.niche = ?', filter.niche);
  if (filter.city) add('c.city ILIKE ?', `%${filter.city}%`);
  if (filter.organizationForm) add('c.organization_form ILIKE ?', `%${filter.organizationForm}%`);
  if (filter.search) {
    parameters.push(`%${filter.search}%`);
    const parameter = `$${parameters.length + 1}`;
    conditions.push(`(
      c.legal_name ILIKE ${parameter}
      OR c.display_name ILIKE ${parameter}
      OR c.registration_number ILIKE ${parameter}
      OR c.city ILIKE ${parameter}
    )`);
  }
  if (filter.sourceActiveOnly) add('c.source_active = true');
  if (filter.excludeBranches) add('c.is_branch = false');
  if (filter.onlyWithoutSite && !regenerateExisting) {
    add('NOT EXISTS (SELECT 1 FROM sites s WHERE s.company_id = c.id)');
  }

  return {
    clause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    parameters,
  };
}

async function getActiveJobRow(): Promise<DemoGenerationJobRow | null> {
  const rows = await db
    .select()
    .from(demoGenerationJobs)
    .where(inArray(demoGenerationJobs.status, [...activeStatuses]))
    .orderBy(desc(demoGenerationJobs.createdAt))
    .limit(1);
  return rows[0] ?? null;
}

export async function listDemoGenerationJobs(): Promise<DemoGenerationJob[]> {
  const rows = await db
    .select()
    .from(demoGenerationJobs)
    .orderBy(desc(demoGenerationJobs.createdAt))
    .limit(50);
  return rows.map(mapDemoGenerationJob);
}

export async function getDemoGenerationJob(id: string): Promise<DemoGenerationJobDetail | null> {
  const rows = await db.select().from(demoGenerationJobs).where(eq(demoGenerationJobs.id, id)).limit(1);
  const job = rows[0];
  if (!job) return null;

  const recentRows = await db
    .select({ item: demoGenerationItems, companyName: companies.legalName })
    .from(demoGenerationItems)
    .innerJoin(companies, eq(demoGenerationItems.companyId, companies.id))
    .where(eq(demoGenerationItems.jobId, id))
    .orderBy(desc(demoGenerationItems.createdAt))
    .limit(100);

  return {
    job: mapDemoGenerationJob(job),
    recentItems: recentRows.map((row) => mapDemoGenerationItem(row.item, row.companyName)),
  };
}

async function materializeItems(jobId: string, input: StartDemoGenerationJobInput): Promise<number> {
  if (input.selectionMode === 'SELECTED') {
    const result = await pool.query(
      `
        INSERT INTO demo_generation_items (job_id, company_id)
        SELECT $1::uuid, c.id
        FROM companies c
        WHERE c.id = ANY($2::uuid[])
        ON CONFLICT (job_id, company_id) DO NOTHING
      `,
      [jobId, input.companyIds],
    );
    return result.rowCount ?? 0;
  }

  const filter = buildFilterSql(input.filter, input.regenerateExisting);
  const parameters: unknown[] = [jobId, ...filter.parameters];
  const limitSql = input.maxCompanies == null ? '' : `LIMIT $${parameters.push(input.maxCompanies)}`;
  const result = await pool.query(
    `
      INSERT INTO demo_generation_items (job_id, company_id)
      SELECT $1::uuid, c.id
      FROM companies c
      ${filter.clause}
      ORDER BY c.id
      ${limitSql}
      ON CONFLICT (job_id, company_id) DO NOTHING
    `,
    parameters,
  );
  return result.rowCount ?? 0;
}

export async function startDemoGenerationJob(
  input: StartDemoGenerationJobInput,
): Promise<DemoGenerationJob> {
  const active = await getActiveJobRow();
  if (active) throw new Error('DEMO_JOB_ALREADY_ACTIVE');

  const provider = input.provider ?? config.CONTENT_PROVIDER;
  if ((provider === 'openai' || input.classificationMode === 'openai') && !config.OPENAI_API_KEY) {
    throw new Error('OPENAI_NOT_CONFIGURED');
  }

  let job: DemoGenerationJobRow;
  try {
    const rows = await db
      .insert(demoGenerationJobs)
      .values({
        selectionMode: input.selectionMode,
        companyFilter: input.filter,
        maxCompanies: input.maxCompanies ?? null,
        provider,
        theme: input.theme,
        classificationMode: input.classificationMode,
        regenerateExisting: input.regenerateExisting,
      })
      .returning();
    const created = rows[0];
    if (!created) throw new Error('DEMO_JOB_CREATE_FAILED');
    job = created;
  } catch (error) {
    const databaseError = error as { code?: string };
    if (databaseError.code === '23505') throw new Error('DEMO_JOB_ALREADY_ACTIVE');
    throw error;
  }

  try {
    const requestedCount = await materializeItems(job.id, input);
    const updatedRows = await db
      .update(demoGenerationJobs)
      .set({
        requestedCount,
        status: requestedCount === 0 ? 'SUCCEEDED' : 'QUEUED',
        completedAt: requestedCount === 0 ? new Date() : null,
      })
      .where(eq(demoGenerationJobs.id, job.id))
      .returning();
    const updated = updatedRows[0];
    if (!updated) throw new Error('DEMO_JOB_UPDATE_FAILED');
    if (requestedCount > 0) queueDemoGenerationJob(updated.id);
    return mapDemoGenerationJob(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Materializacija podjetij ni uspela.';
    await db
      .update(demoGenerationJobs)
      .set({ status: 'FAILED', errorMessage: message.slice(0, 10_000), completedAt: new Date() })
      .where(eq(demoGenerationJobs.id, job.id));
    throw error;
  }
}

export async function cancelDemoGenerationJob(id: string): Promise<DemoGenerationJob | null> {
  const currentRows = await db
    .select()
    .from(demoGenerationJobs)
    .where(eq(demoGenerationJobs.id, id))
    .limit(1);
  const current = currentRows[0];
  if (!current) return null;

  if (current.status === 'QUEUED') {
    const now = new Date();
    await db
      .update(demoGenerationItems)
      .set({ status: 'CANCELLED', completedAt: now })
      .where(and(eq(demoGenerationItems.jobId, id), eq(demoGenerationItems.status, 'QUEUED')));
  }

  const rows = await db
    .update(demoGenerationJobs)
    .set(
      current.status === 'QUEUED'
        ? { cancelRequested: true, status: 'CANCELLED', completedAt: new Date() }
        : { cancelRequested: true },
    )
    .where(eq(demoGenerationJobs.id, id))
    .returning();
  return rows[0] ? mapDemoGenerationJob(rows[0]) : null;
}

function queueDemoGenerationJob(jobId: string): void {
  if (runningJobs.has(jobId)) return;
  setImmediate(() => void runDemoGenerationJob(jobId));
}

async function claimNextItem(jobId: string): Promise<DemoGenerationItemRow | null> {
  const result = await pool.query<DemoGenerationItemRow>(
    `
      WITH next_item AS (
        SELECT id
        FROM demo_generation_items
        WHERE job_id = $1::uuid AND status = 'QUEUED'
        ORDER BY created_at, id
        FOR UPDATE SKIP LOCKED
        LIMIT 1
      )
      UPDATE demo_generation_items item
      SET status = 'RUNNING', started_at = now(), error_message = NULL
      FROM next_item
      WHERE item.id = next_item.id
      RETURNING
        item.id AS "id",
        item.job_id AS "jobId",
        item.company_id AS "companyId",
        item.status AS "status",
        item.site_id AS "siteId",
        item.generation_id AS "generationId",
        item.error_message AS "errorMessage",
        item.started_at AS "startedAt",
        item.completed_at AS "completedAt",
        item.created_at AS "createdAt"
    `,
    [jobId],
  );
  return result.rows[0] ?? null;
}

async function updateProgress(
  jobId: string,
  outcome: 'SUCCEEDED' | 'FAILED' | 'SKIPPED',
): Promise<void> {
  const counter =
    outcome === 'SUCCEEDED'
      ? 'succeeded_count'
      : outcome === 'FAILED'
        ? 'failed_count'
        : 'skipped_count';
  await pool.query(
    `
      UPDATE demo_generation_jobs
      SET processed_count = processed_count + 1,
          ${counter} = ${counter} + 1,
          current_company_id = NULL,
          updated_at = now()
      WHERE id = $1::uuid
    `,
    [jobId],
  );
}

async function finishJob(jobId: string): Promise<void> {
  const rows = await db.select().from(demoGenerationJobs).where(eq(demoGenerationJobs.id, jobId)).limit(1);
  const job = rows[0];
  if (!job) return;

  if (job.cancelRequested) {
    await db
      .update(demoGenerationItems)
      .set({ status: 'CANCELLED', completedAt: new Date() })
      .where(
        and(
          eq(demoGenerationItems.jobId, jobId),
          inArray(demoGenerationItems.status, ['QUEUED', 'RUNNING']),
        ),
      );
  }

  const counts = await pool.query<{
    succeeded_count: string;
    failed_count: string;
    skipped_count: string;
  }>(
    `
      SELECT
        count(*) FILTER (WHERE status = 'SUCCEEDED')::text AS succeeded_count,
        count(*) FILTER (WHERE status = 'FAILED')::text AS failed_count,
        count(*) FILTER (WHERE status = 'SKIPPED')::text AS skipped_count
      FROM demo_generation_items
      WHERE job_id = $1::uuid
    `,
    [jobId],
  );
  const succeededCount = Number(counts.rows[0]?.succeeded_count ?? 0);
  const failedCount = Number(counts.rows[0]?.failed_count ?? 0);
  const skippedCount = Number(counts.rows[0]?.skipped_count ?? 0);
  const processedCount = succeededCount + failedCount + skippedCount;
  const status = job.cancelRequested
    ? 'CANCELLED'
    : failedCount > 0 && succeededCount === 0
      ? 'FAILED'
      : failedCount > 0
        ? 'PARTIAL'
        : 'SUCCEEDED';

  await db
    .update(demoGenerationJobs)
    .set({
      status,
      processedCount,
      succeededCount,
      failedCount,
      skippedCount,
      currentCompanyId: null,
      completedAt: new Date(),
    })
    .where(eq(demoGenerationJobs.id, jobId));
}

async function runDemoGenerationJob(jobId: string): Promise<void> {
  if (runningJobs.has(jobId)) return;
  runningJobs.add(jobId);

  try {
    await db
      .update(demoGenerationItems)
      .set({ status: 'QUEUED', startedAt: null })
      .where(and(eq(demoGenerationItems.jobId, jobId), eq(demoGenerationItems.status, 'RUNNING')));

    const claimedRows = await db
      .update(demoGenerationJobs)
      .set({ status: 'RUNNING', startedAt: new Date(), errorMessage: null })
      .where(and(eq(demoGenerationJobs.id, jobId), inArray(demoGenerationJobs.status, [...activeStatuses])))
      .returning();
    const job = claimedRows[0];
    if (!job) return;

    while (true) {
      const currentRows = await db
        .select()
        .from(demoGenerationJobs)
        .where(eq(demoGenerationJobs.id, jobId))
        .limit(1);
      const current = currentRows[0];
      if (!current || current.cancelRequested) break;

      const item = await claimNextItem(jobId);
      if (!item) break;

      await db
        .update(demoGenerationJobs)
        .set({ currentCompanyId: item.companyId })
        .where(eq(demoGenerationJobs.id, jobId));

      try {
        const companyRows = await db.select().from(companies).where(eq(companies.id, item.companyId)).limit(1);
        const company = companyRows[0];
        if (!company || !company.sourceActive) {
          await db
            .update(demoGenerationItems)
            .set({ status: 'SKIPPED', errorMessage: 'Podjetje ni aktivno v trenutnem viru.', completedAt: new Date() })
            .where(eq(demoGenerationItems.id, item.id));
          await updateProgress(jobId, 'SKIPPED');
          continue;
        }

        const existingSites = await db.select({ id: sites.id }).from(sites).where(eq(sites.companyId, item.companyId)).limit(1);
        if (existingSites[0] && !job.regenerateExisting) {
          await db
            .update(demoGenerationItems)
            .set({ status: 'SKIPPED', siteId: existingSites[0].id, errorMessage: 'Demo stran že obstaja.', completedAt: new Date() })
            .where(eq(demoGenerationItems.id, item.id));
          await updateProgress(jobId, 'SKIPPED');
          continue;
        }

        const result = await generateSiteForCompany(item.companyId, {
          provider: job.provider as 'mock' | 'openai',
          theme: job.theme as 'auto' | 'slate' | 'warm' | 'emerald',
          classificationMode: job.classificationMode,
        });
        await db
          .update(demoGenerationItems)
          .set({
            status: 'SUCCEEDED',
            siteId: result.site.id,
            generationId: result.generation.id,
            completedAt: new Date(),
          })
          .where(eq(demoGenerationItems.id, item.id));
        await updateProgress(jobId, 'SUCCEEDED');
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Neznana napaka pri generiranju';
        await db
          .update(demoGenerationItems)
          .set({ status: 'FAILED', errorMessage: message.slice(0, 10_000), completedAt: new Date() })
          .where(eq(demoGenerationItems.id, item.id));
        await updateProgress(jobId, 'FAILED');
      }
    }

    await finishJob(jobId);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Neznana napaka batch opravila';
    await db
      .update(demoGenerationJobs)
      .set({ status: 'FAILED', errorMessage: message.slice(0, 10_000), completedAt: new Date() })
      .where(eq(demoGenerationJobs.id, jobId));
  } finally {
    runningJobs.delete(jobId);
  }
}

export async function resumeDemoGenerationJobs(): Promise<void> {
  const active = await getActiveJobRow();
  if (active) queueDemoGenerationJob(active.id);
}
