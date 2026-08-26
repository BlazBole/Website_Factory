import { buildApp } from './app.js';
import { config } from './config.js';
import { startAuditRetentionCleanup } from './services/audit-retention-service.js';
import { resumeDemoGenerationJobs } from './services/demo-generation-job-service.js';
import { resumeOpsiSyncJobs } from './services/registry/opsi-sync-service.js';

const app = await buildApp();
let stopAuditRetentionCleanup = (): void => {};

async function shutdown(signal: string): Promise<void> {
  app.log.info({ signal }, 'Shutting down');
  stopAuditRetentionCleanup();
  await app.close();
  process.exit(0);
}

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));

try {
  await app.listen({ host: config.HOST, port: config.PORT });
  stopAuditRetentionCleanup = startAuditRetentionCleanup(app.log);
  await resumeOpsiSyncJobs();
  await resumeDemoGenerationJobs();
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
