import type { FastifyReply, FastifyRequest } from 'fastify';
import { db } from '../db/client.js';
import { adminAuditEvents } from '../db/schema.js';
import {
  httpAuditCategory,
  httpAuditEventType,
  httpAuditOutcome,
  httpAuditSeverity,
  shouldAuditHttpRequest,
  type AuditCategory,
  type AuditOutcome,
  type AuditSeverity,
} from './audit-policy.js';

type AuditSource = 'SEMANTIC' | 'HTTP';

function semanticCategory(eventType: string): AuditCategory {
  if (eventType.startsWith('AUTH_') || eventType.startsWith('ADMIN_')) return 'SECURITY';
  if (eventType.startsWith('OPSI_') || eventType.startsWith('SYSTEM_')) return 'SYSTEM';
  return 'APPLICATION';
}

function semanticOutcome(eventType: string): AuditOutcome {
  if (/DELIVERY_FAILED|FAILED|FAILURE|ERROR|REUSE_DETECTED/.test(eventType)) return 'FAILED';
  if (/REJECTED|LOCKED|DISABLED|REVOKED/.test(eventType)) return 'DENIED';
  return 'SUCCESS';
}

function semanticSeverity(eventType: string): AuditSeverity {
  if (/REUSE_DETECTED|DELIVERY_FAILED/.test(eventType)) return 'ERROR';
  if (/REJECTED|LOCKED|DISABLED|REVOKED/.test(eventType)) return 'WARN';
  return 'INFO';
}

export async function writeAuditEvent(input: {
  eventType: string;
  category?: AuditCategory | undefined;
  severity?: AuditSeverity | undefined;
  outcome?: AuditOutcome | undefined;
  source?: AuditSource | undefined;
  actorUserId?: string | null | undefined;
  targetUserId?: string | null | undefined;
  sessionId?: string | null | undefined;
  ipAddress?: string | null | undefined;
  userAgent?: string | null | undefined;
  httpMethod?: string | null | undefined;
  routePattern?: string | null | undefined;
  requestPath?: string | null | undefined;
  statusCode?: number | null | undefined;
  durationMs?: number | null | undefined;
  requestId?: string | null | undefined;
  resourceType?: string | null | undefined;
  resourceId?: string | null | undefined;
  metadata?: Record<string, unknown> | undefined;
}): Promise<void> {
  await db.insert(adminAuditEvents).values({
    eventType: input.eventType,
    category: input.category ?? semanticCategory(input.eventType),
    severity: input.severity ?? semanticSeverity(input.eventType),
    outcome: input.outcome ?? semanticOutcome(input.eventType),
    source: input.source ?? 'SEMANTIC',
    actorUserId: input.actorUserId ?? null,
    targetUserId: input.targetUserId ?? null,
    sessionId: input.sessionId ?? null,
    ipAddress: input.ipAddress?.slice(0, 128) ?? null,
    userAgent: input.userAgent?.slice(0, 1000) ?? null,
    httpMethod: input.httpMethod?.slice(0, 16) ?? null,
    routePattern: input.routePattern?.slice(0, 500) ?? null,
    requestPath: input.requestPath?.slice(0, 1000) ?? null,
    statusCode: input.statusCode ?? null,
    durationMs: input.durationMs == null ? null : Math.max(0, Math.round(input.durationMs)),
    requestId: input.requestId?.slice(0, 200) ?? null,
    resourceType: input.resourceType?.slice(0, 120) ?? null,
    resourceId: input.resourceId?.slice(0, 200) ?? null,
    metadata: input.metadata ?? {},
  });
}

function resourceContext(routePattern: string | null, params: unknown): {
  resourceType: string | null;
  resourceId: string | null;
} {
  if (!routePattern) return { resourceType: null, resourceId: null };

  const normalized = routePattern
    .replace(/^\/api\/v1\/(?:admin|auth)\/?/, '')
    .split('/')
    .filter(Boolean);
  const resourceType = normalized[0] ?? null;

  let resourceId: string | null = null;
  if (params && typeof params === 'object') {
    const record = params as Record<string, unknown>;
    for (const key of ['id', 'userId', 'companyId', 'siteId', 'jobId']) {
      const value = record[key];
      if (typeof value === 'string' && value.length <= 200) {
        resourceId = value;
        break;
      }
    }
  }

  return { resourceType, resourceId };
}

/**
 * Appends only security-relevant or state-changing HTTP records.
 * Successful read-only GET/HEAD/OPTIONS traffic is deliberately omitted to keep the
 * security trail useful and bounded. Request bodies, query strings, cookies and
 * authorization headers are never persisted.
 */
export async function auditHttpRequest(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const rawPath = request.url.split('?')[0] ?? request.url;
  const statusCode = reply.statusCode;

  if (!shouldAuditHttpRequest(rawPath, request.method, statusCode)) return;

  const routePattern = request.routeOptions?.url ?? rawPath;
  const { resourceType, resourceId } = resourceContext(routePattern, request.params);

  try {
    await writeAuditEvent({
      eventType: httpAuditEventType(rawPath, request.method, statusCode),
      category: httpAuditCategory(rawPath, statusCode),
      severity: httpAuditSeverity(statusCode),
      outcome: httpAuditOutcome(statusCode),
      source: 'HTTP',
      actorUserId: request.adminAuth?.user.id ?? null,
      sessionId: request.adminAuth?.sessionId ?? null,
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'] ?? null,
      httpMethod: request.method,
      routePattern,
      requestPath: rawPath,
      statusCode,
      durationMs: reply.elapsedTime,
      requestId: String(request.id),
      resourceType,
      resourceId,
      metadata: {},
    });
  } catch (error) {
    // Audit persistence must never change the already-computed HTTP response.
    request.log.error({ err: error, requestId: request.id }, 'Failed to persist admin audit event');
  }
}
