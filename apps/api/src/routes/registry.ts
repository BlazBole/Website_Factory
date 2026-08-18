import {
  opsiImportOverviewSchema,
  opsiSyncJobSchema,
  startOpsiSyncInputSchema,
} from '@website-factory/contracts';
import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import {
  cancelOpsiSync,
  getOpsiImportOverview,
  getOpsiSyncJob,
  startOpsiSync,
} from '../services/registry/opsi-sync-service.js';

const uuidParamsSchema = z.object({ id: z.string().uuid() });
const errorSchema = z.object({ error: z.string(), message: z.string() });

export const registryRoutes: FastifyPluginAsync = async (app) => {
  const api = app.withTypeProvider<ZodTypeProvider>();

  api.get(
    '/overview',
    {
      schema: {
        tags: ['admin', 'registry'],
        summary: 'Get OPSI registry import overview and latest sync job',
        response: { 200: opsiImportOverviewSchema },
      },
    },
    async () => getOpsiImportOverview(),
  );

  api.post(
    '/sync',
    {
      schema: {
        tags: ['admin', 'registry'],
        summary: 'Start a streaming sync of the public OPSI PRS CSV',
        body: startOpsiSyncInputSchema,
        response: { 202: opsiSyncJobSchema, 400: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        const job = await startOpsiSync(request.body);
        return reply.code(202).send(job);
      } catch (error) {
        return reply.code(400).send({
          error: 'REGISTRY_SYNC_FAILED',
          message: error instanceof Error ? error.message : 'Sinhronizacije ni bilo mogoče zagnati.',
        });
      }
    },
  );

  api.get(
    '/sync-jobs/:id',
    {
      schema: {
        tags: ['admin', 'registry'],
        summary: 'Get OPSI registry sync progress',
        params: uuidParamsSchema,
        response: { 200: opsiSyncJobSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const job = await getOpsiSyncJob(request.params.id);
      if (!job) return reply.code(404).send({ error: 'NOT_FOUND', message: 'Sync opravilo ni bilo najdeno.' });
      return job;
    },
  );

  api.post(
    '/sync-jobs/:id/cancel',
    {
      schema: {
        tags: ['admin', 'registry'],
        summary: 'Request cancellation of an OPSI sync',
        params: uuidParamsSchema,
        response: { 200: opsiSyncJobSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const job = await cancelOpsiSync(request.params.id);
      if (!job) return reply.code(404).send({ error: 'NOT_FOUND', message: 'Sync opravilo ni bilo najdeno.' });
      return job;
    },
  );
};
