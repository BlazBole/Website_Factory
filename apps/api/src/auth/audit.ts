import { db } from '../db/client.js';
import { adminAuditEvents } from '../db/schema.js';

export async function writeAuditEvent(input: {
  eventType: string;
  actorUserId?: string | null | undefined;
  targetUserId?: string | null | undefined;
  sessionId?: string | null | undefined;
  ipAddress?: string | null | undefined;
  userAgent?: string | null | undefined;
  metadata?: Record<string, unknown> | undefined;
}): Promise<void> {
  await db.insert(adminAuditEvents).values({
    eventType: input.eventType,
    actorUserId: input.actorUserId ?? null,
    targetUserId: input.targetUserId ?? null,
    sessionId: input.sessionId ?? null,
    ipAddress: input.ipAddress ?? null,
    userAgent: input.userAgent?.slice(0, 1000) ?? null,
    metadata: input.metadata ?? {},
  });
}
