import {
  type AdminAuditOptions,
  type AuditCategory,
  type AuditOutcome,
  type AuditSource,
  type PaginatedAdminAudit,
} from '@website-factory/contracts';
import {
  and,
  count,
  desc,
  eq,
  ilike,
  inArray,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import { db } from '../db/client.js';
import { adminAuditEvents, adminUsers } from '../db/schema.js';

type AuditQuery = {
  page: number;
  limit: number;
  fromDate?: string | undefined;
  toDate?: string | undefined;
  actorUserId?: string | undefined;
  category?: AuditCategory | undefined;
  outcome?: AuditOutcome | undefined;
  source?: AuditSource | undefined;
  eventType?: string | undefined;
  endpoint?: string | undefined;
  method?: string | undefined;
  statusCode?: number | undefined;
  search?: string | undefined;
};

function whereFor(query: AuditQuery): SQL | undefined {
  const conditions: SQL[] = [];

  if (query.fromDate) {
    conditions.push(
      sql`(${adminAuditEvents.createdAt} AT TIME ZONE 'Europe/Ljubljana')::date >= ${query.fromDate}::date`,
    );
  }
  if (query.toDate) {
    conditions.push(
      sql`(${adminAuditEvents.createdAt} AT TIME ZONE 'Europe/Ljubljana')::date <= ${query.toDate}::date`,
    );
  }
  if (query.actorUserId) conditions.push(eq(adminAuditEvents.actorUserId, query.actorUserId));
  if (query.category) conditions.push(eq(adminAuditEvents.category, query.category));
  if (query.outcome) conditions.push(eq(adminAuditEvents.outcome, query.outcome));
  if (query.source) conditions.push(eq(adminAuditEvents.source, query.source));
  if (query.eventType) conditions.push(eq(adminAuditEvents.eventType, query.eventType));
  if (query.endpoint) conditions.push(eq(adminAuditEvents.routePattern, query.endpoint));
  if (query.method) conditions.push(eq(adminAuditEvents.httpMethod, query.method));
  if (query.statusCode) conditions.push(eq(adminAuditEvents.statusCode, query.statusCode));

  if (query.search) {
    const needle = `%${query.search}%`;
    const searchCondition = or(
      ilike(adminAuditEvents.eventType, needle),
      ilike(adminAuditEvents.routePattern, needle),
      ilike(adminAuditEvents.requestPath, needle),
      ilike(adminAuditEvents.requestId, needle),
      ilike(adminAuditEvents.ipAddress, needle),
      ilike(adminAuditEvents.resourceId, needle),
    );
    if (searchCondition) conditions.push(searchCondition);
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

function actorView(row: { id: string; email: string; fullName: string }) {
  return { id: row.id, email: row.email, fullName: row.fullName };
}

export async function listAdminAuditEvents(query: AuditQuery): Promise<PaginatedAdminAudit> {
  const where = whereFor(query);
  const offset = (query.page - 1) * query.limit;

  const [rows, totalRows, summaryRows] = await Promise.all([
    db
      .select()
      .from(adminAuditEvents)
      .where(where)
      .orderBy(desc(adminAuditEvents.createdAt), desc(adminAuditEvents.id))
      .limit(query.limit)
      .offset(offset),
    db.select({ value: count() }).from(adminAuditEvents).where(where),
    db
      .select({
        total: sql<number>`count(*)::int`,
        successes: sql<number>`count(*) filter (where ${adminAuditEvents.outcome} = 'SUCCESS')::int`,
        denied: sql<number>`count(*) filter (where ${adminAuditEvents.outcome} = 'DENIED')::int`,
        failed: sql<number>`count(*) filter (where ${adminAuditEvents.outcome} = 'FAILED')::int`,
        securityEvents: sql<number>`count(*) filter (where ${adminAuditEvents.category} = 'SECURITY')::int`,
        httpRequests: sql<number>`count(*) filter (where ${adminAuditEvents.source} = 'HTTP')::int`,
        uniqueActors: sql<number>`count(distinct ${adminAuditEvents.actorUserId})::int`,
      })
      .from(adminAuditEvents)
      .where(where),
  ]);

  const userIds = Array.from(
    new Set(
      rows
        .flatMap((row) => [row.actorUserId, row.targetUserId])
        .filter((value): value is string => Boolean(value)),
    ),
  );
  const users = userIds.length
    ? await db
        .select({ id: adminUsers.id, email: adminUsers.email, fullName: adminUsers.fullName })
        .from(adminUsers)
        .where(inArray(adminUsers.id, userIds))
    : [];
  const userMap = new Map(users.map((user) => [user.id, actorView(user)]));

  const total = totalRows[0]?.value ?? 0;
  const summary = summaryRows[0] ?? {
    total: 0,
    successes: 0,
    denied: 0,
    failed: 0,
    securityEvents: 0,
    httpRequests: 0,
    uniqueActors: 0,
  };

  return {
    items: rows.map((row) => ({
      id: row.id,
      eventType: row.eventType,
      category: row.category as AuditCategory,
      severity: row.severity as 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL',
      outcome: row.outcome as AuditOutcome,
      source: row.source as AuditSource,
      actor: row.actorUserId ? userMap.get(row.actorUserId) ?? null : null,
      target: row.targetUserId ? userMap.get(row.targetUserId) ?? null : null,
      sessionId: row.sessionId,
      ipAddress: row.ipAddress,
      userAgent: row.userAgent,
      httpMethod: row.httpMethod,
      routePattern: row.routePattern,
      requestPath: row.requestPath,
      statusCode: row.statusCode,
      durationMs: row.durationMs,
      requestId: row.requestId,
      resourceType: row.resourceType,
      resourceId: row.resourceId,
      metadata: row.metadata,
      createdAt: row.createdAt.toISOString(),
    })),
    page: query.page,
    limit: query.limit,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
    summary: {
      total: Number(summary.total ?? 0),
      successes: Number(summary.successes ?? 0),
      denied: Number(summary.denied ?? 0),
      failed: Number(summary.failed ?? 0),
      securityEvents: Number(summary.securityEvents ?? 0),
      httpRequests: Number(summary.httpRequests ?? 0),
      uniqueActors: Number(summary.uniqueActors ?? 0),
    },
  };
}

export async function getAdminAuditOptions(): Promise<AdminAuditOptions> {
  const [users, eventRows, endpointRows, methodRows] = await Promise.all([
    db
      .select({ id: adminUsers.id, email: adminUsers.email, fullName: adminUsers.fullName })
      .from(adminUsers)
      .orderBy(adminUsers.fullName),
    db
      .selectDistinct({ value: adminAuditEvents.eventType })
      .from(adminAuditEvents)
      .orderBy(adminAuditEvents.eventType),
    db
      .selectDistinct({ value: adminAuditEvents.routePattern })
      .from(adminAuditEvents)
      .where(sql`${adminAuditEvents.routePattern} IS NOT NULL`)
      .orderBy(adminAuditEvents.routePattern),
    db
      .selectDistinct({ value: adminAuditEvents.httpMethod })
      .from(adminAuditEvents)
      .where(sql`${adminAuditEvents.httpMethod} IS NOT NULL`)
      .orderBy(adminAuditEvents.httpMethod),
  ]);

  return {
    users: users.map(actorView),
    eventTypes: eventRows.map((row) => row.value),
    endpoints: endpointRows.map((row) => row.value).filter((value): value is string => Boolean(value)),
    methods: methodRows.map((row) => row.value).filter((value): value is string => Boolean(value)),
  };
}
