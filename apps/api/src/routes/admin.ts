import {
  companySchema,
  companyStatusSchema,
  companyWithSiteSchema,
  createCompanyInputSchema,
  dashboardSchema,
  generateSiteInputSchema,
  generationSchema,
  metadataSchema,
  nicheSchema,
  paginatedCompaniesSchema,
  siteListItemSchema,
  siteListSchema,
  siteSchema,
  updateCompanyInputSchema,
  updateSiteInputSchema,
} from '@website-factory/contracts';
import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { config } from '../config.js';
import {
  createCompany,
  deleteCompany,
  getCompany,
  getMetadata,
  listCompanies,
  updateCompany,
} from '../services/company-service.js';
import { getDashboard } from '../services/dashboard-service.js';
import { generateSiteForCompany } from '../services/generation-service.js';
import {
  getSite,
  listSites,
  publishSite,
  unpublishSite,
  updateSite,
} from '../services/site-service.js';

const uuidParamsSchema = z.object({ id: z.string().uuid() });
const errorSchema = z.object({ error: z.string(), message: z.string() });
const deleteResponseSchema = z.object({ success: z.boolean() });
const generateResponseSchema = z.object({ site: siteSchema, generation: generationSchema });
const companyListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(200).optional(),
  status: companyStatusSchema.optional(),
  niche: nicheSchema.optional(),
});

export const adminRoutes: FastifyPluginAsync = async (app) => {
  const api = app.withTypeProvider<ZodTypeProvider>();

  api.addHook('onRequest', async (request, reply) => {
    if (!config.ADMIN_API_KEY) return;
    const supplied = request.headers['x-admin-api-key'];
    if (supplied !== config.ADMIN_API_KEY) {
      return reply.code(401).send({
        error: 'UNAUTHORIZED',
        message: 'A valid x-admin-api-key header is required.',
      });
    }
  });

  api.get(
    '/metadata',
    {
      schema: {
        tags: ['admin'],
        summary: 'Get allowed niches, themes, statuses, and providers',
        response: { 200: metadataSchema },
      },
    },
    async () => getMetadata(),
  );

  api.get(
    '/dashboard',
    {
      schema: {
        tags: ['admin'],
        summary: 'Get dashboard counters',
        response: { 200: dashboardSchema },
      },
    },
    async () => getDashboard(),
  );

  api.get(
    '/companies',
    {
      schema: {
        tags: ['admin', 'companies'],
        summary: 'List and filter companies',
        querystring: companyListQuerySchema,
        response: { 200: paginatedCompaniesSchema },
      },
    },
    async (request) => {
      const query = {
        page: request.query.page,
        limit: request.query.limit,
        ...(request.query.search !== undefined
          ? { search: request.query.search }
          : {}),
        ...(request.query.status !== undefined
          ? { status: request.query.status }
          : {}),
        ...(request.query.niche !== undefined
          ? { niche: request.query.niche }
          : {}),
      };

      return listCompanies(query);
    },
  );

  api.post(
    '/companies',
    {
      schema: {
        tags: ['admin', 'companies'],
        summary: 'Create a company',
        body: createCompanyInputSchema,
        response: { 201: companySchema, 409: errorSchema },
      },
    },
    async (request, reply) => {
      const company = await createCompany(request.body);
      return reply.code(201).send(company);
    },
  );

  api.get(
    '/companies/:id',
    {
      schema: {
        tags: ['admin', 'companies'],
        summary: 'Get a company, its site, and generation history',
        params: uuidParamsSchema,
        response: { 200: companyWithSiteSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const result = await getCompany(request.params.id);
      if (!result) {
        return reply.code(404).send({ error: 'NOT_FOUND', message: 'Company was not found.' });
      }
      return result;
    },
  );

  api.patch(
    '/companies/:id',
    {
      schema: {
        tags: ['admin', 'companies'],
        summary: 'Update a company',
        params: uuidParamsSchema,
        body: updateCompanyInputSchema,
        response: { 200: companySchema, 404: errorSchema, 409: errorSchema },
      },
    },
    async (request, reply) => {
      const company = await updateCompany(request.params.id, request.body);
      if (!company) {
        return reply.code(404).send({ error: 'NOT_FOUND', message: 'Company was not found.' });
      }
      return company;
    },
  );

  api.delete(
    '/companies/:id',
    {
      schema: {
        tags: ['admin', 'companies'],
        summary: 'Delete a company and its generated data',
        params: uuidParamsSchema,
        response: { 200: deleteResponseSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const deleted = await deleteCompany(request.params.id);
      if (!deleted) {
        return reply.code(404).send({ error: 'NOT_FOUND', message: 'Company was not found.' });
      }
      return { success: true };
    },
  );

  api.post(
    '/companies/:id/generate',
    {
      schema: {
        tags: ['admin', 'generation'],
        summary: 'Generate or regenerate website content for a company',
        params: uuidParamsSchema,
        body: generateSiteInputSchema,
        response: { 200: generateResponseSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        return await generateSiteForCompany(request.params.id, request.body);
      } catch (error) {
        if (error instanceof Error && error.message === 'COMPANY_NOT_FOUND') {
          return reply.code(404).send({ error: 'NOT_FOUND', message: 'Company was not found.' });
        }
        throw error;
      }
    },
  );

  api.get(
    '/sites',
    {
      schema: {
        tags: ['admin', 'sites'],
        summary: 'List generated sites',
        response: { 200: siteListSchema },
      },
    },
    async () => listSites(),
  );

  api.get(
    '/sites/:id',
    {
      schema: {
        tags: ['admin', 'sites'],
        summary: 'Get a generated site',
        params: uuidParamsSchema,
        response: { 200: siteListItemSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const result = await getSite(request.params.id);
      if (!result) {
        return reply.code(404).send({ error: 'NOT_FOUND', message: 'Site was not found.' });
      }
      return result;
    },
  );

  api.patch(
    '/sites/:id',
    {
      schema: {
        tags: ['admin', 'sites'],
        summary: 'Update site theme or structured content',
        params: uuidParamsSchema,
        body: updateSiteInputSchema,
        response: { 200: siteSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const result = await updateSite(request.params.id, request.body);
      if (!result) {
        return reply.code(404).send({ error: 'NOT_FOUND', message: 'Site was not found.' });
      }
      return result;
    },
  );

  api.post(
    '/sites/:id/publish',
    {
      schema: {
        tags: ['admin', 'sites'],
        summary: 'Publish a generated site',
        params: uuidParamsSchema,
        response: { 200: siteSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const result = await publishSite(request.params.id);
      if (!result) {
        return reply.code(404).send({
          error: 'NOT_FOUND',
          message: 'A generated site eligible for publishing was not found.',
        });
      }
      return result;
    },
  );

  api.post(
    '/sites/:id/unpublish',
    {
      schema: {
        tags: ['admin', 'sites'],
        summary: 'Return a site to generated preview status',
        params: uuidParamsSchema,
        response: { 200: siteSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const result = await unpublishSite(request.params.id);
      if (!result) {
        return reply.code(404).send({ error: 'NOT_FOUND', message: 'Site was not found.' });
      }
      return result;
    },
  );
};
