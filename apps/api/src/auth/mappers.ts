import {
  adminSessionSchema,
  adminUserSchema,
  type AdminSession,
  type AdminUser,
} from '@website-factory/contracts';
import type { AdminSessionRow, AdminUserRow } from '../db/schema.js';

function iso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

export function mapAdminUser(row: AdminUserRow): AdminUser {
  return adminUserSchema.parse({
    id: row.id,
    email: row.email,
    fullName: row.fullName,
    role: row.role,
    status: row.status,
    emailVerifiedAt: iso(row.emailVerifiedAt),
    passwordChangedAt: iso(row.passwordChangedAt),
    lockedUntil: iso(row.lockedUntil),
    lastLoginAt: iso(row.lastLoginAt),
    invitedBy: row.invitedBy,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export function mapAdminSession(row: AdminSessionRow, currentSessionId: string): AdminSession {
  return adminSessionSchema.parse({
    id: row.id,
    userId: row.userId,
    current: row.id === currentSessionId,
    expired: row.expiresAt.getTime() <= Date.now(),
    expiresAt: row.expiresAt.toISOString(),
    revokedAt: iso(row.revokedAt),
    revokedReason: row.revokedReason,
    lastSeenAt: row.lastSeenAt.toISOString(),
    ipAddress: row.ipAddress,
    userAgent: row.userAgent,
    createdAt: row.createdAt.toISOString(),
  });
}
