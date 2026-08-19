import type { AdminUser } from '@website-factory/contracts';

export type AdminAuthContext = {
  user: AdminUser;
  sessionId: string;
};

declare module 'fastify' {
  interface FastifyRequest {
    adminAuth: AdminAuthContext | null;
  }
}
