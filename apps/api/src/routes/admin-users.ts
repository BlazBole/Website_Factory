import {
  adminInvitationResultSchema,
  adminUserListSchema,
  adminUserSchema,
  authMessageSchema,
  inviteAdminInputSchema,
  updateAdminUserStatusInputSchema,
} from '@website-factory/contracts';
import type { FastifyPluginAsync, FastifyReply } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import {
  deletePendingAdmin,
  inviteAdmin,
  listAdminUsers,
  resendAdminInvitation,
  revokeAllAdminSessions,
  updateAdminStatus,
} from '../auth/admin-user-service.js';
import { AuthError } from '../auth/errors.js';

const uuidParamsSchema = z.object({ id: z.string().uuid() });
const errorSchema = z.object({ error: z.string(), message: z.string() });

function sendAuthError(error: unknown, reply: FastifyReply) {
  if (error instanceof AuthError) {
    return reply.code(error.statusCode).send({ error: error.code, message: error.message });
  }
  throw error;
}

export const adminUserRoutes: FastifyPluginAsync = async (app) => {
  const api = app.withTypeProvider<ZodTypeProvider>();

  api.get(
    '/',
    {
      schema: {
        tags: ['admin', 'admin-users'],
        summary: 'List closed-system admin accounts',
        security: [{ BearerAuth: [] }],
        response: { 200: adminUserListSchema },
      },
    },
    async () => listAdminUsers(),
  );

  api.post(
    '/',
    {
      config: { rateLimit: { max: 10, timeWindow: '1 hour' } },
      schema: {
        tags: ['admin', 'admin-users'],
        summary: 'Invite another administrator; there is no public registration',
        security: [{ BearerAuth: [] }],
        body: inviteAdminInputSchema,
        response: { 201: adminInvitationResultSchema, 409: errorSchema, 503: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        const result = await inviteAdmin({
          ...request.body,
          actorUserId: request.adminAuth!.user.id,
        });
        return reply.code(201).send(result);
      } catch (error) {
        return sendAuthError(error, reply);
      }
    },
  );

  api.post(
    '/:id/resend-invitation',
    {
      config: { rateLimit: { max: 10, timeWindow: '1 hour' } },
      schema: {
        tags: ['admin', 'admin-users'],
        summary: 'Invalidate the old invitation and send a new one',
        security: [{ BearerAuth: [] }],
        params: uuidParamsSchema,
        response: { 200: adminInvitationResultSchema, 404: errorSchema, 409: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        return await resendAdminInvitation(request.params.id, request.adminAuth!.user.id);
      } catch (error) {
        return sendAuthError(error, reply);
      }
    },
  );

  api.patch(
    '/:id/status',
    {
      schema: {
        tags: ['admin', 'admin-users'],
        summary: 'Enable or disable an activated admin account',
        security: [{ BearerAuth: [] }],
        params: uuidParamsSchema,
        body: updateAdminUserStatusInputSchema,
        response: { 200: adminUserSchema, 400: errorSchema, 404: errorSchema, 409: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        return await updateAdminStatus({
          userId: request.params.id,
          actorUserId: request.adminAuth!.user.id,
          status: request.body.status,
        });
      } catch (error) {
        return sendAuthError(error, reply);
      }
    },
  );

  api.post(
    '/:id/revoke-sessions',
    {
      schema: {
        tags: ['admin', 'admin-users'],
        summary: 'Revoke every active session for an admin account',
        security: [{ BearerAuth: [] }],
        params: uuidParamsSchema,
        response: { 200: authMessageSchema, 404: errorSchema },
      },
    },
    async (request) => {
      const count = await revokeAllAdminSessions(request.params.id, request.adminAuth!.user.id);
      return { success: true, message: `Preklicanih sej: ${count}.` };
    },
  );

  api.delete(
    '/:id',
    {
      schema: {
        tags: ['admin', 'admin-users'],
        summary: 'Delete only a still-pending invitation account',
        security: [{ BearerAuth: [] }],
        params: uuidParamsSchema,
        response: { 200: authMessageSchema, 404: errorSchema, 409: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        await deletePendingAdmin(request.params.id, request.adminAuth!.user.id);
        return { success: true, message: 'Čakajoči račun je bil odstranjen.' };
      } catch (error) {
        return sendAuthError(error, reply);
      }
    },
  );
};
