import { and, desc, eq, isNull, ne, sql } from 'drizzle-orm';
import type { AdminInvitationResult, AdminUser, AdminUserStatus } from '@website-factory/contracts';
import { config } from '../config.js';
import { db } from '../db/client.js';
import { adminInvitations, adminSessions, adminUsers } from '../db/schema.js';
import { writeAuditEvent } from './audit.js';
import { AuthError } from './errors.js';
import { mapAdminUser } from './mappers.js';
import { createOrRenewInvitation } from './service.js';

export async function listAdminUsers(): Promise<AdminUser[]> {
  const rows = await db.select().from(adminUsers).orderBy(desc(adminUsers.createdAt));
  return rows.map(mapAdminUser);
}

export async function inviteAdmin(input: {
  email: string;
  fullName: string;
  actorUserId: string;
}): Promise<AdminInvitationResult> {
  const result = await createOrRenewInvitation(input);
  return {
    user: result.user,
    expiresAt: result.expiresAt.toISOString(),
    deliveryMode: result.deliveryMode,
    debugActivationUrl: config.AUTH_DEBUG_LINKS ? result.activationUrl : null,
  };
}

export async function resendAdminInvitation(
  userId: string,
  actorUserId: string,
): Promise<AdminInvitationResult> {
  const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, userId)).limit(1);
  const user = rows[0];
  if (!user) throw new AuthError('USER_NOT_FOUND', 404, 'Administrator ne obstaja.');
  if (user.status !== 'PENDING') {
    throw new AuthError('USER_NOT_PENDING', 409, 'Povabilo je mogoče ponovno poslati samo čakajočemu računu.');
  }
  return inviteAdmin({ email: user.email, fullName: user.fullName, actorUserId });
}

export async function updateAdminStatus(input: {
  userId: string;
  actorUserId: string;
  status: Extract<AdminUserStatus, 'ACTIVE' | 'DISABLED'>;
}): Promise<AdminUser> {
  if (input.userId === input.actorUserId && input.status === 'DISABLED') {
    throw new AuthError('CANNOT_DISABLE_SELF', 400, 'Svojega računa ne moreš onemogočiti.');
  }

  const now = new Date();
  const updated = await db.transaction(async (tx) => {
    // Serialise administrator status changes so two concurrent requests cannot
    // disable the last two active administrators at the same time.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(982451653)`);

    const rows = await tx.select().from(adminUsers).where(eq(adminUsers.id, input.userId)).limit(1);
    const target = rows[0];
    if (!target) throw new AuthError('USER_NOT_FOUND', 404, 'Administrator ne obstaja.');
    if (!target.passwordHash) {
      throw new AuthError(
        'USER_NOT_ACTIVATED',
        409,
        'Čakajočega računa ni mogoče neposredno omogočiti. Pošlji novo povabilo.',
      );
    }

    if (input.status === 'DISABLED') {
      const result = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(adminUsers)
        .where(and(eq(adminUsers.status, 'ACTIVE'), ne(adminUsers.id, input.userId)));
      if (Number(result[0]?.count ?? 0) < 1) {
        throw new AuthError(
          'LAST_ACTIVE_ADMIN',
          409,
          'Zadnjega aktivnega administratorja ni mogoče onemogočiti.',
        );
      }
    }

    const changed = await tx
      .update(adminUsers)
      .set({ status: input.status, lockedUntil: null, failedLoginCount: 0 })
      .where(eq(adminUsers.id, input.userId))
      .returning();

    if (input.status === 'DISABLED') {
      await tx
        .update(adminSessions)
        .set({ revokedAt: now, revokedReason: 'user_disabled' })
        .where(and(eq(adminSessions.userId, input.userId), isNull(adminSessions.revokedAt)));
    }
    return changed[0] ?? null;
  });

  if (!updated) throw new AuthError('USER_NOT_FOUND', 404, 'Administrator ne obstaja.');

  await writeAuditEvent({
    eventType: input.status === 'ACTIVE' ? 'ADMIN_ENABLED' : 'ADMIN_DISABLED',
    actorUserId: input.actorUserId,
    targetUserId: input.userId,
  });
  return mapAdminUser(updated);
}

export async function revokeAllAdminSessions(userId: string, actorUserId: string): Promise<number> {
  const users = await db.select({ id: adminUsers.id }).from(adminUsers).where(eq(adminUsers.id, userId)).limit(1);
  if (!users[0]) throw new AuthError('USER_NOT_FOUND', 404, 'Administrator ne obstaja.');

  const now = new Date();
  const rows = await db
    .update(adminSessions)
    .set({ revokedAt: now, revokedReason: 'revoked_by_admin' })
    .where(and(eq(adminSessions.userId, userId), isNull(adminSessions.revokedAt)))
    .returning({ id: adminSessions.id });
  await writeAuditEvent({
    eventType: 'ADMIN_SESSIONS_REVOKED',
    actorUserId,
    targetUserId: userId,
    metadata: { count: rows.length },
  });
  return rows.length;
}

export async function deletePendingAdmin(userId: string, actorUserId: string): Promise<void> {
  const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, userId)).limit(1);
  const target = rows[0];
  if (!target) throw new AuthError('USER_NOT_FOUND', 404, 'Administrator ne obstaja.');
  if (target.status !== 'PENDING') {
    throw new AuthError('USER_NOT_PENDING', 409, 'Izbris je dovoljen samo za še neaktiviran račun.');
  }
  await db.transaction(async (tx) => {
    await tx.delete(adminInvitations).where(eq(adminInvitations.userId, userId));
    await tx.delete(adminUsers).where(eq(adminUsers.id, userId));
  });
  await writeAuditEvent({
    eventType: 'ADMIN_PENDING_ACCOUNT_DELETED',
    actorUserId,
    metadata: { deletedUserId: userId, email: target.email },
  });
}
