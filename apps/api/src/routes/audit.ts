import {
  adminAuditOptionsSchema,
  auditCategorySchema,
  auditOutcomeSchema,
  auditSourceSchema,
  paginatedAdminAuditSchema,
} from '@website-factory/contracts';
import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { getAdminAuditOptions, listAdminAuditEvents } from '../services/audit-service.js';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const auditQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(10).max(100).default(50),
  fromDate: dateSchema.optional(),
  toDate: dateSchema.optional(),
  actorUserId: z.string().uuid().optional(),
  category: auditCategorySchema.optional(),
  outcome: auditOutcomeSchema.optional(),
  source: auditSourceSchema.optional(),
  eventType: z.string().trim().max(160).optional(),
  endpoint: z.string().trim().max(500).optional(),
  method: z.string().trim().max(16).optional(),
  statusCode: z.coerce.number().int().min(100).max(599).optional(),
  search: z.string().trim().max(200).optional(),
});

export const auditRoutes: FastifyPluginAsync = async (app) => {
  const api = app.withTypeProvider<ZodTypeProvider>();

  api.get(
    '/',
    {
      schema: {
        tags: ['admin', 'audit'],
        summary: 'List read-only admin audit events with security and HTTP filters',
        security: [{ BearerAuth: [] }],
        querystring: auditQuerySchema,
        response: { 200: paginatedAdminAuditSchema },
      },
    },
    async (request) => listAdminAuditEvents(request.query),
  );

  api.get(
    '/options',
    {
      schema: {
        tags: ['admin', 'audit'],
        summary: 'Return audit filter values',
        security: [{ BearerAuth: [] }],
        response: { 200: adminAuditOptionsSchema },
      },
    },
    async () => getAdminAuditOptions(),
  );
};
