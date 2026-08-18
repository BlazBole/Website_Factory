import { z } from 'zod';
import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { pool } from '../db/client.js';

const healthResponseSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  database: z.enum(['up', 'down']),
  timestamp: z.string(),
});

export const healthRoutes: FastifyPluginAsync = async (app) => {
  const api = app.withTypeProvider<ZodTypeProvider>();

  api.get(
    '/health',
    {
      schema: {
        tags: ['system'],
        summary: 'Service and database health check',
        response: {
          200: healthResponseSchema,
          503: healthResponseSchema,
        },
      },
    },
    async (_request, reply) => {
      try {
        await pool.query('SELECT 1');
        return {
          status: 'ok' as const,
          database: 'up' as const,
          timestamp: new Date().toISOString(),
        };
      } catch {
        return reply.code(503).send({
          status: 'degraded',
          database: 'down',
          timestamp: new Date().toISOString(),
        });
      }
    },
  );
};
