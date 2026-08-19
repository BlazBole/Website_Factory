import {
  activateAdminInputSchema,
  adminInvitationPreviewSchema,
  adminSessionListSchema,
  authLoginInputSchema,
  authLoginResponseSchema,
  authLogoutInputSchema,
  authMeSchema,
  authMessageSchema,
  authRefreshInputSchema,
  authResendTwoFactorInputSchema,
  authTokenPairSchema,
  authVerifyTwoFactorInputSchema,
  changeAdminPasswordInputSchema,
  inspectAdminInvitationInputSchema,
} from '@website-factory/contracts';
import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { AuthError } from '../auth/errors.js';
import { getAccessTokenFromRequest, requireAdminAuth } from '../auth/middleware.js';
import {
  activateInvitation,
  beginLogin,
  changePassword,
  inspectInvitation,
  listUserSessions,
  logoutSession,
  refreshSession,
  resendLoginCode,
  revokeSession,
  verifyLoginCode,
} from '../auth/service.js';

const errorSchema = z.object({ error: z.string(), message: z.string() });
const sessionParamsSchema = z.object({ id: z.string().uuid() });

function contextFrom(request: FastifyRequest) {
  return {
    ipAddress: request.ip,
    userAgent: request.headers['user-agent'] ?? null,
  };
}

function sendAuthError(error: unknown, reply: FastifyReply) {
  if (error instanceof AuthError) {
    return reply.code(error.statusCode).send({ error: error.code, message: error.message });
  }
  throw error;
}

export const authRoutes: FastifyPluginAsync = async (app) => {
  const api = app.withTypeProvider<ZodTypeProvider>();

  api.post(
    '/login',
    {
      config: { rateLimit: { max: 5, timeWindow: '15 minutes' } },
      schema: {
        tags: ['auth'],
        summary: 'Verify email and password, then send the mandatory email OTP',
        body: authLoginInputSchema,
        response: { 200: authLoginResponseSchema, 401: errorSchema, 503: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        return await beginLogin(request.body.email, request.body.password, contextFrom(request));
      } catch (error) {
        return sendAuthError(error, reply);
      }
    },
  );

  api.post(
    '/verify-2fa',
    {
      config: { rateLimit: { max: 10, timeWindow: '15 minutes' } },
      schema: {
        tags: ['auth'],
        summary: 'Verify the one-time email code and create a server-side session',
        body: authVerifyTwoFactorInputSchema,
        response: { 200: authTokenPairSchema, 401: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        return await verifyLoginCode(
          request.body.challengeToken,
          request.body.code,
          contextFrom(request),
        );
      } catch (error) {
        return sendAuthError(error, reply);
      }
    },
  );

  api.post(
    '/resend-2fa',
    {
      config: { rateLimit: { max: 3, timeWindow: '10 minutes' } },
      schema: {
        tags: ['auth'],
        summary: 'Rotate and resend the one-time email code',
        body: authResendTwoFactorInputSchema,
        response: { 200: authLoginResponseSchema, 401: errorSchema, 429: errorSchema, 503: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        return await resendLoginCode(request.body.challengeToken, contextFrom(request));
      } catch (error) {
        return sendAuthError(error, reply);
      }
    },
  );

  api.post(
    '/refresh',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      schema: {
        tags: ['auth'],
        summary: 'Rotate the opaque refresh token and issue a new access JWT',
        body: authRefreshInputSchema,
        response: { 200: authTokenPairSchema, 401: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        return await refreshSession(request.body.refreshToken, contextFrom(request));
      } catch (error) {
        return sendAuthError(error, reply);
      }
    },
  );

  api.post(
    '/logout',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      schema: {
        tags: ['auth'],
        summary: 'Revoke the current server-side session',
        body: authLogoutInputSchema,
        response: { 200: authMessageSchema },
      },
    },
    async (request) => {
      await logoutSession(
        request.body.refreshToken,
        getAccessTokenFromRequest(request),
        contextFrom(request),
      );
      return { success: true, message: 'Odjava je bila uspešna.' };
    },
  );

  api.post(
    '/invitation/inspect',
    {
      config: { rateLimit: { max: 20, timeWindow: '15 minutes' } },
      schema: {
        tags: ['auth'],
        summary: 'Validate a one-time admin invitation',
        body: inspectAdminInvitationInputSchema,
        response: { 200: adminInvitationPreviewSchema, 400: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        return await inspectInvitation(request.body.token);
      } catch (error) {
        return sendAuthError(error, reply);
      }
    },
  );

  api.post(
    '/activate',
    {
      config: { rateLimit: { max: 5, timeWindow: '30 minutes' } },
      schema: {
        tags: ['auth'],
        summary: 'Activate an invited admin account and set its password',
        body: activateAdminInputSchema,
        response: { 200: authMessageSchema, 400: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        await activateInvitation(request.body.token, request.body.password, contextFrom(request));
        return { success: true, message: 'Račun je aktiviran. Sedaj se lahko prijaviš.' };
      } catch (error) {
        return sendAuthError(error, reply);
      }
    },
  );

  api.get(
    '/me',
    {
      preHandler: requireAdminAuth,
      schema: {
        tags: ['auth'],
        summary: 'Return the authenticated admin',
        security: [{ BearerAuth: [] }],
        response: { 200: authMeSchema, 401: errorSchema },
      },
    },
    async (request) => ({ user: request.adminAuth!.user }),
  );

  api.get(
    '/sessions',
    {
      preHandler: requireAdminAuth,
      schema: {
        tags: ['auth'],
        summary: 'List sessions for the authenticated admin',
        security: [{ BearerAuth: [] }],
        response: { 200: adminSessionListSchema, 401: errorSchema },
      },
    },
    async (request) =>
      listUserSessions(request.adminAuth!.user.id, request.adminAuth!.sessionId),
  );

  api.delete(
    '/sessions/:id',
    {
      preHandler: requireAdminAuth,
      schema: {
        tags: ['auth'],
        summary: 'Revoke another session belonging to the authenticated admin',
        security: [{ BearerAuth: [] }],
        params: sessionParamsSchema,
        response: { 200: authMessageSchema, 400: errorSchema, 401: errorSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        await revokeSession(
          request.adminAuth!.user.id,
          request.params.id,
          request.adminAuth!.sessionId,
        );
        return { success: true, message: 'Seja je bila preklicana.' };
      } catch (error) {
        return sendAuthError(error, reply);
      }
    },
  );

  api.post(
    '/change-password',
    {
      preHandler: requireAdminAuth,
      config: { rateLimit: { max: 5, timeWindow: '30 minutes' } },
      schema: {
        tags: ['auth'],
        summary: 'Change the current admin password and revoke other sessions',
        security: [{ BearerAuth: [] }],
        body: changeAdminPasswordInputSchema,
        response: { 200: authMessageSchema, 400: errorSchema, 401: errorSchema },
      },
    },
    async (request, reply) => {
      try {
        await changePassword({
          userId: request.adminAuth!.user.id,
          currentSessionId: request.adminAuth!.sessionId,
          currentPassword: request.body.currentPassword,
          newPassword: request.body.newPassword,
          context: contextFrom(request),
        });
        return { success: true, message: 'Geslo je bilo spremenjeno.' };
      } catch (error) {
        return sendAuthError(error, reply);
      }
    },
  );
};
