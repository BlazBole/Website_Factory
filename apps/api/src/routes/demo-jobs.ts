import {
  demoGenerationJobDetailSchema,
  demoGenerationJobListSchema,
  demoGenerationJobSchema,
  startDemoGenerationJobInputSchema,
} from '@website-factory/contracts';
import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import {
  cancelDemoGenerationJob,
  getDemoGenerationJob,
  listDemoGenerationJobs,
  startDemoGenerationJob,
} from '../services/demo-generation-job-service.js';

const uuidParamsSchema = z.object({ id: z.string().uuid() });
const errorSchema = z.object({ error: z.string(), message: z.string() });

export const demoJobRoutes: FastifyPluginAsync = async (app) => {
  const api = app.withTypeProvider<ZodTypeProvider>();

  api.get(
    '/',
    {
      schema: {
        tags: ['admin', 'generation jobs'],
        summary: 'List persistent batch demo generation jobs',
        response: { 200: demoGenerationJobListSchema },
      },
    },
    async () => listDemoGenerationJobs(),
  );

  api.post(
    '/',
    {
      schema: {
        tags: ['admin', 'generation jobs'],
        summary: 'Create a batch demo generation job for selected, filtered, or all companies',
        body: startDemoGenerationJobInputSchema,
        response: { 202: demoGenerationJobSchema, 400: errorSchema, 409: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        const job = await startDemoGenerationJob(request.body);
        return reply.code(202).send(job);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Opravila ni bilo mogoče zagnati.';
        if (message === 'DEMO_JOB_ALREADY_ACTIVE') {
          return reply.code(409).send({
            error: 'DEMO_JOB_ALREADY_ACTIVE',
            message: 'Eno batch generiranje že teče. Počakaj, da se zaključi ali ga prekliči.',
          });
        }
        if (message === 'OPENAI_NOT_CONFIGURED') {
          return reply.code(400).send({
            error: 'OPENAI_NOT_CONFIGURED',
            message: 'OpenAI ključ ni nastavljen. Izberi mock oziroma rules/hybrid brez OpenAI.',
          });
        }
        return reply.code(400).send({ error: 'DEMO_JOB_FAILED', message });
      }
    },
  );

  api.get(
    '/:id',
    {
      schema: {
        tags: ['admin', 'generation jobs'],
        summary: 'Get batch generation progress and recent items',
        params: uuidParamsSchema,
        response: { 200: demoGenerationJobDetailSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const job = await getDemoGenerationJob(request.params.id);
      if (!job) return reply.code(404).send({ error: 'NOT_FOUND', message: 'Opravilo ni bilo najdeno.' });
      return job;
    },
  );

  api.post(
    '/:id/cancel',
    {
      schema: {
        tags: ['admin', 'generation jobs'],
        summary: 'Cancel a batch demo generation job',
        params: uuidParamsSchema,
        response: { 200: demoGenerationJobSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const job = await cancelDemoGenerationJob(request.params.id);
      if (!job) return reply.code(404).send({ error: 'NOT_FOUND', message: 'Opravilo ni bilo najdeno.' });
      return job;
    },
  );
};
