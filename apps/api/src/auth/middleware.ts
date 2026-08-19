import type { FastifyReply, FastifyRequest } from 'fastify';
import { authenticateAccessToken } from './service.js';
import './types.js';

function bearerToken(header: string | undefined): string | null {
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match?.[1] ?? null;
}

export async function requireAdminAuth(request: FastifyRequest, reply: FastifyReply) {
  const token = bearerToken(request.headers.authorization);
  if (!token) {
    return reply.code(401).send({ error: 'UNAUTHORIZED', message: 'Prijava je obvezna.' });
  }
  try {
    request.adminAuth = await authenticateAccessToken(token);
  } catch {
    request.adminAuth = null;
    return reply.code(401).send({ error: 'UNAUTHORIZED', message: 'Prijava ni veljavna.' });
  }
}

export function getAccessTokenFromRequest(request: FastifyRequest): string | undefined {
  return bearerToken(request.headers.authorization) ?? undefined;
}
