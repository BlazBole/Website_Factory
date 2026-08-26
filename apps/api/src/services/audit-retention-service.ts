import type { FastifyBaseLogger } from 'fastify';
import { asc, inArray, lt } from 'drizzle-orm';
import { db } from '../db/client.js';
import { adminAuditEvents } from '../db/schema.js';

export const AUDIT_RETENTION_DAYS = 365;
const AUDIT_CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;
const AUDIT_CLEANUP_BATCH_SIZE = 2_500;

export function auditRetentionCutoff(now = new Date()): Date {
  return new Date(now.getTime() - AUDIT_RETENTION_DAYS * 24 * 60 * 60 * 1000);
}

/**
 * Deletes expired audit records in bounded batches so a cleanup cannot load a large
 * result set into memory or hold an unnecessarily large delete operation at once.
 */
export async function purgeExpiredAuditEvents(now = new Date()): Promise<{
  deleted: number;
  cutoff: Date;
}> {
  const cutoff = auditRetentionCutoff(now);
  let deletedCount = 0;

  for (;;) {
    const expired = await db
      .select({ id: adminAuditEvents.id })
      .from(adminAuditEvents)
      .where(lt(adminAuditEvents.createdAt, cutoff))
      .orderBy(asc(adminAuditEvents.createdAt))
      .limit(AUDIT_CLEANUP_BATCH_SIZE);

    if (expired.length === 0) break;

    const deleted = await db
      .delete(adminAuditEvents)
      .where(inArray(adminAuditEvents.id, expired.map((row) => row.id)))
      .returning({ id: adminAuditEvents.id });

    deletedCount += deleted.length;

    if (expired.length < AUDIT_CLEANUP_BATCH_SIZE) break;
  }

  return { deleted: deletedCount, cutoff };
}

/**
 * Runs once on API startup and then once every 24 hours.
 * A retention failure is logged to the application logger but never takes the API down.
 */
export function startAuditRetentionCleanup(logger: FastifyBaseLogger): () => void {
  let running = false;
  let stopped = false;

  const run = async (reason: 'startup' | 'scheduled'): Promise<void> => {
    if (running || stopped) return;
    running = true;

    try {
      const result = await purgeExpiredAuditEvents();
      logger.info(
        {
          reason,
          deleted: result.deleted,
          retentionDays: AUDIT_RETENTION_DAYS,
          cutoff: result.cutoff.toISOString(),
        },
        'Admin audit retention cleanup completed',
      );
    } catch (error) {
      logger.error(
        { err: error, reason, retentionDays: AUDIT_RETENTION_DAYS },
        'Admin audit retention cleanup failed',
      );
    } finally {
      running = false;
    }
  };

  void run('startup');
  const timer = setInterval(() => void run('scheduled'), AUDIT_CLEANUP_INTERVAL_MS);
  timer.unref();

  return () => {
    stopped = true;
    clearInterval(timer);
  };
}
