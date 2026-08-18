import { publicSiteSchema } from '@website-factory/contracts';
import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { getPublicSite } from '../services/site-service.js';

const paramsSchema = z.object({ slug: z.string().trim().min(1).max(250) });
const errorSchema = z.object({ error: z.string(), message: z.string() });

export const publicRoutes: FastifyPluginAsync = async (app) => {
  const api = app.withTypeProvider<ZodTypeProvider>();

  api.get(
    '/sites/:slug',
    {
      schema: {
        tags: ['public'],
        summary: 'Get a generated demo site by slug',
        params: paramsSchema,
        response: {
          200: publicSiteSchema,
          404: errorSchema,
        },
      },
    },
    async (request, reply) => {
      const result = await getPublicSite(request.params.slug);
      if (!result) {
        return reply.code(404).send({
          error: 'NOT_FOUND',
          message: 'Demo site was not found.',
        });
      }
      return result;
    },
  );
};
