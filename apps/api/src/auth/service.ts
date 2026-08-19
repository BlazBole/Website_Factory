import { randomUUID } from 'node:crypto';
import {
  and,
  desc,
  eq,
  gt,
  isNull,
  ne,
  sql,
} from 'drizzle-orm';
import {
  inviteAdminInputSchema,
  type AdminInvitationPreview,
  type InviteAdminInput,
  type AdminSession,
  type AdminUser,
  type AuthLoginResponse,
  type AuthTokenPair,
} from '@website-factory/contracts';
import { config } from '../config.js';
import { db } from '../db/client.js';
import {
  adminInvitations,
  adminLoginChallenges,
  adminSessions,
  adminUsers,
} from '../db/schema.js';
import { writeAuditEvent } from './audit.js';
import { AuthError } from './errors.js';
import { sendAdminInvitation, sendLoginCode } from './mailer.js';
import { mapAdminSession, mapAdminUser } from './mappers.js';
import {
  consumeDummyPasswordWork,
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
} from './password.js';
import {
  createRefreshToken,
  createStructuredToken,
  generateOtpCode,
  hashOtp,
  otpMatches,
  parseRefreshToken,
  parseStructuredToken,
  refreshTokenMatches,
  secureHashMatches,
  signAccessToken,
  verifyAccessToken,
} from './tokens.js';

export type RequestContext = {
  ipAddress?: string | null | undefined;
  userAgent?: string | null | undefined;
};

const genericLoginError = () =>
  new AuthError('INVALID_CREDENTIALS', 401, 'E-pošta ali geslo ni pravilno.');

function addSeconds(date: Date, seconds: number): Date {
  return new Date(date.getTime() + seconds * 1000);
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function findUserByEmail(email: string) {
  const rows = await db
    .select()
    .from(adminUsers)
    .where(sql`lower(${adminUsers.email}) = ${normalizeEmail(email)}`)
    .limit(1);
  return rows[0] ?? null;
}

async function recordFailedPassword(userId: string, context: RequestContext): Promise<void> {
  const now = new Date();
  const lockUntil = addSeconds(now, config.AUTH_LOCKOUT_SECONDS);
  const rows = await db
    .update(adminUsers)
    .set({
      failedLoginCount: sql<number>`CASE
        WHEN ${adminUsers.failedLoginCount} + 1 >= ${config.AUTH_MAX_LOGIN_ATTEMPTS}
        THEN 0
        ELSE ${adminUsers.failedLoginCount} + 1
      END`,
      lockedUntil: sql<Date | null>`CASE
        WHEN ${adminUsers.failedLoginCount} + 1 >= ${config.AUTH_MAX_LOGIN_ATTEMPTS}
        THEN ${lockUntil}
        ELSE ${adminUsers.lockedUntil}
      END`,
    })
    .where(eq(adminUsers.id, userId))
    .returning({ lockedUntil: adminUsers.lockedUntil });
  const lockedUntil = rows[0]?.lockedUntil;
  const locked = lockedUntil instanceof Date && lockedUntil.getTime() > now.getTime();
  await writeAuditEvent({
    eventType: locked ? 'AUTH_ACCOUNT_TEMPORARILY_LOCKED' : 'AUTH_PASSWORD_REJECTED',
    targetUserId: userId,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });
}

export async function beginLogin(
  email: string,
  password: string,
  context: RequestContext,
): Promise<AuthLoginResponse> {
  const user = await findUserByEmail(email);

  if (!user || !user.passwordHash) {
    await consumeDummyPasswordWork(password);
    await writeAuditEvent({
      eventType: 'AUTH_LOGIN_REJECTED',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      metadata: { reason: 'invalid_credentials' },
    });
    throw genericLoginError();
  }

  const passwordValid = await verifyPassword(password, user.passwordHash);
  const locked = user.lockedUntil !== null && user.lockedUntil.getTime() > Date.now();
  if (!passwordValid || locked || user.status !== 'ACTIVE') {
    if (!passwordValid && user.status === 'ACTIVE' && !locked) {
      await recordFailedPassword(user.id, context);
    }
    await writeAuditEvent({
      eventType: 'AUTH_LOGIN_REJECTED',
      targetUserId: user.id,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      metadata: { reason: locked ? 'locked' : user.status !== 'ACTIVE' ? 'inactive' : 'invalid_credentials' },
    });
    throw genericLoginError();
  }

  const now = new Date();
  const challengeId = randomUUID();
  const challenge = createStructuredToken(challengeId);
  const code = generateOtpCode();
  const expiresAt = addSeconds(now, config.AUTH_OTP_TTL_SECONDS);

  await db.transaction(async (tx) => {
    await tx
      .update(adminLoginChallenges)
      .set({ invalidatedAt: now })
      .where(
        and(
          eq(adminLoginChallenges.userId, user.id),
          isNull(adminLoginChallenges.consumedAt),
          isNull(adminLoginChallenges.invalidatedAt),
        ),
      );

    await tx.insert(adminLoginChallenges).values({
      id: challengeId,
      userId: user.id,
      challengeTokenHash: challenge.secretHash,
      otpHash: hashOtp(challengeId, code),
      maxAttempts: config.AUTH_OTP_MAX_ATTEMPTS,
      expiresAt,
      requestedIp: context.ipAddress ?? null,
      userAgent: context.userAgent?.slice(0, 1000) ?? null,
    });

    await tx
      .update(adminUsers)
      .set({ failedLoginCount: 0, lockedUntil: null })
      .where(eq(adminUsers.id, user.id));
  });

  try {
    await sendLoginCode({
      email: user.email,
      fullName: user.fullName,
      code,
      expiresMinutes: Math.ceil(config.AUTH_OTP_TTL_SECONDS / 60),
    });
    await db
      .update(adminLoginChallenges)
      .set({ sentAt: new Date(), sendError: null })
      .where(eq(adminLoginChallenges.id, challengeId));
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Mail delivery failed.';
    await db
      .update(adminLoginChallenges)
      .set({ invalidatedAt: new Date(), sendError: message.slice(0, 1000) })
      .where(eq(adminLoginChallenges.id, challengeId));
    await writeAuditEvent({
      eventType: 'AUTH_OTP_DELIVERY_FAILED',
      targetUserId: user.id,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });
    throw new AuthError('OTP_DELIVERY_FAILED', 503, 'Potrditvene kode ni bilo mogoče poslati.');
  }

  await writeAuditEvent({
    eventType: 'AUTH_PASSWORD_ACCEPTED_OTP_SENT',
    targetUserId: user.id,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });

  return { challengeToken: challenge.token, expiresAt: expiresAt.toISOString() };
}

async function loadChallenge(token: string) {
  const parsed = parseStructuredToken(token);
  if (!parsed) return null;
  const rows = await db
    .select({ challenge: adminLoginChallenges, user: adminUsers })
    .from(adminLoginChallenges)
    .innerJoin(adminUsers, eq(adminUsers.id, adminLoginChallenges.userId))
    .where(eq(adminLoginChallenges.id, parsed.id))
    .limit(1);
  const row = rows[0];
  if (!row || !secureHashMatches(parsed.secret, row.challenge.challengeTokenHash)) return null;
  return row;
}

export async function resendLoginCode(
  challengeToken: string,
  context: RequestContext,
): Promise<AuthLoginResponse> {
  const loaded = await loadChallenge(challengeToken);
  if (!loaded) throw new AuthError('INVALID_CHALLENGE', 401, 'Prijavna seja ni veljavna.');
  const { challenge: oldChallenge, user } = loaded;
  if (oldChallenge.resendCount >= config.AUTH_OTP_MAX_RESENDS) {
    throw new AuthError(
      'OTP_RESEND_LIMIT',
      429,
      'Doseženo je največje število ponovnih pošiljanj. Začni novo prijavo.',
    );
  }
  if (
    oldChallenge.consumedAt ||
    oldChallenge.invalidatedAt ||
    oldChallenge.expiresAt.getTime() <= Date.now() ||
    user.status !== 'ACTIVE'
  ) {
    throw new AuthError('INVALID_CHALLENGE', 401, 'Prijavna seja ni več veljavna.');
  }

  const now = new Date();
  const newToken = createStructuredToken(oldChallenge.id);
  const code = generateOtpCode();
  const expiresAt = addSeconds(now, config.AUTH_OTP_TTL_SECONDS);
  const rotated = await db
    .update(adminLoginChallenges)
    .set({
      challengeTokenHash: newToken.secretHash,
      otpHash: hashOtp(oldChallenge.id, code),
      attempts: 0,
      resendCount: sql<number>`${adminLoginChallenges.resendCount} + 1`,
      expiresAt,
      sentAt: null,
      sendError: null,
      requestedIp: context.ipAddress ?? null,
      userAgent: context.userAgent?.slice(0, 1000) ?? null,
    })
    .where(
      and(
        eq(adminLoginChallenges.id, oldChallenge.id),
        eq(adminLoginChallenges.challengeTokenHash, oldChallenge.challengeTokenHash),
        eq(adminLoginChallenges.otpHash, oldChallenge.otpHash),
        isNull(adminLoginChallenges.consumedAt),
        isNull(adminLoginChallenges.invalidatedAt),
        gt(adminLoginChallenges.expiresAt, now),
        sql`${adminLoginChallenges.resendCount} < ${config.AUTH_OTP_MAX_RESENDS}`,
      ),
    )
    .returning({ id: adminLoginChallenges.id });
  if (rotated.length !== 1) {
    throw new AuthError(
      'OTP_RESEND_LIMIT',
      429,
      'Kode ni mogoče ponovno poslati. Začni novo prijavo.',
    );
  }

  try {
    await sendLoginCode({
      email: user.email,
      fullName: user.fullName,
      code,
      expiresMinutes: Math.ceil(config.AUTH_OTP_TTL_SECONDS / 60),
    });
    await db
      .update(adminLoginChallenges)
      .set({ sentAt: new Date() })
      .where(eq(adminLoginChallenges.id, oldChallenge.id));
  } catch (error) {
    await db
      .update(adminLoginChallenges)
      .set({
        invalidatedAt: new Date(),
        sendError: (error instanceof Error ? error.message : 'Mail delivery failed.').slice(0, 1000),
      })
      .where(eq(adminLoginChallenges.id, oldChallenge.id));
    throw new AuthError('OTP_DELIVERY_FAILED', 503, 'Potrditvene kode ni bilo mogoče poslati.');
  }

  await writeAuditEvent({
    eventType: 'AUTH_OTP_RESENT',
    targetUserId: user.id,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });
  return { challengeToken: newToken.token, expiresAt: expiresAt.toISOString() };
}

export async function verifyLoginCode(
  challengeToken: string,
  code: string,
  context: RequestContext,
): Promise<AuthTokenPair> {
  const loaded = await loadChallenge(challengeToken);
  if (!loaded) throw new AuthError('INVALID_OTP', 401, 'Koda ali prijavna seja ni pravilna.');
  const { challenge, user } = loaded;
  const now = new Date();
  if (
    challenge.consumedAt ||
    challenge.invalidatedAt ||
    challenge.expiresAt.getTime() <= now.getTime() ||
    challenge.attempts >= challenge.maxAttempts ||
    user.status !== 'ACTIVE'
  ) {
    throw new AuthError('INVALID_OTP', 401, 'Koda ali prijavna seja ni pravilna.');
  }

  if (!otpMatches(challenge.id, code, challenge.otpHash)) {
    const updated = await db
      .update(adminLoginChallenges)
      .set({
        attempts: sql<number>`${adminLoginChallenges.attempts} + 1`,
        invalidatedAt: sql<Date | null>`CASE
          WHEN ${adminLoginChallenges.attempts} + 1 >= ${adminLoginChallenges.maxAttempts}
          THEN ${now}
          ELSE ${adminLoginChallenges.invalidatedAt}
        END`,
      })
      .where(
        and(
          eq(adminLoginChallenges.id, challenge.id),
          eq(adminLoginChallenges.challengeTokenHash, challenge.challengeTokenHash),
          eq(adminLoginChallenges.otpHash, challenge.otpHash),
          isNull(adminLoginChallenges.consumedAt),
          isNull(adminLoginChallenges.invalidatedAt),
          gt(adminLoginChallenges.expiresAt, now),
        ),
      )
      .returning({
        attempts: adminLoginChallenges.attempts,
        invalidatedAt: adminLoginChallenges.invalidatedAt,
      });
    const attempt = updated[0];
    const attempts = attempt?.attempts ?? challenge.maxAttempts;
    const locked = attempt?.invalidatedAt !== null && attempt?.invalidatedAt !== undefined;
    await writeAuditEvent({
      eventType: locked ? 'AUTH_OTP_LOCKED' : 'AUTH_OTP_REJECTED',
      targetUserId: user.id,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      metadata: { attempts },
    });
    throw new AuthError('INVALID_OTP', 401, 'Koda ali prijavna seja ni pravilna.');
  }

  const sessionId = randomUUID();
  const refresh = createRefreshToken(sessionId, 1);
  const refreshExpiresAt = addSeconds(now, config.AUTH_REFRESH_TTL_SECONDS);

  await db.transaction(async (tx) => {
    const consumed = await tx
      .update(adminLoginChallenges)
      .set({ consumedAt: now })
      .where(
        and(
          eq(adminLoginChallenges.id, challenge.id),
          eq(adminLoginChallenges.challengeTokenHash, challenge.challengeTokenHash),
          eq(adminLoginChallenges.otpHash, challenge.otpHash),
          isNull(adminLoginChallenges.consumedAt),
          isNull(adminLoginChallenges.invalidatedAt),
        ),
      )
      .returning({ id: adminLoginChallenges.id });
    if (consumed.length !== 1) throw new AuthError('INVALID_OTP', 401, 'Koda je bila že uporabljena.');

    await tx.insert(adminSessions).values({
      id: sessionId,
      userId: user.id,
      refreshTokenHash: refresh.secretHash,
      expiresAt: refreshExpiresAt,
      ipAddress: context.ipAddress ?? null,
      userAgent: context.userAgent?.slice(0, 1000) ?? null,
    });
    await tx
      .update(adminUsers)
      .set({ lastLoginAt: now, failedLoginCount: 0, lockedUntil: null })
      .where(eq(adminUsers.id, user.id));
  });

  const access = await signAccessToken({ userId: user.id, sessionId, email: user.email });
  await writeAuditEvent({
    eventType: 'AUTH_LOGIN_SUCCEEDED',
    actorUserId: user.id,
    targetUserId: user.id,
    sessionId,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });

  return {
    accessToken: access.token,
    refreshToken: refresh.token,
    accessExpiresAt: access.expiresAt.toISOString(),
    refreshExpiresAt: refreshExpiresAt.toISOString(),
    user: mapAdminUser({ ...user, lastLoginAt: now }),
  };
}

export async function authenticateAccessToken(token: string): Promise<{ user: AdminUser; sessionId: string }> {
  let claims;
  try {
    claims = await verifyAccessToken(token);
  } catch {
    throw new AuthError('UNAUTHORIZED', 401, 'Prijava ni veljavna.');
  }

  const rows = await db
    .select({ session: adminSessions, user: adminUsers })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminUsers.id, adminSessions.userId))
    .where(eq(adminSessions.id, claims.sid))
    .limit(1);
  const row = rows[0];
  if (
    !row ||
    row.user.id !== claims.sub ||
    row.user.status !== 'ACTIVE' ||
    row.session.revokedAt ||
    row.session.expiresAt.getTime() <= Date.now()
  ) {
    throw new AuthError('UNAUTHORIZED', 401, 'Prijava ni veljavna.');
  }

  if (Date.now() - row.session.lastSeenAt.getTime() > config.AUTH_SESSION_TOUCH_SECONDS * 1000) {
    await db
      .update(adminSessions)
      .set({ lastSeenAt: new Date() })
      .where(eq(adminSessions.id, row.session.id));
  }
  return { user: mapAdminUser(row.user), sessionId: row.session.id };
}

export async function refreshSession(
  refreshToken: string,
  context: RequestContext,
): Promise<AuthTokenPair> {
  return refreshSessionInternal(refreshToken, context, false);
}

async function refreshSessionInternal(
  refreshToken: string,
  context: RequestContext,
  retriedAfterRace: boolean,
): Promise<AuthTokenPair> {
  const parsed = parseRefreshToken(refreshToken);
  if (!parsed || !refreshTokenMatches(parsed.id, parsed.version, parsed.secret)) {
    throw new AuthError('INVALID_REFRESH_TOKEN', 401, 'Seje ni mogoče obnoviti.');
  }

  const rows = await db
    .select({ session: adminSessions, user: adminUsers })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminUsers.id, adminSessions.userId))
    .where(eq(adminSessions.id, parsed.id))
    .limit(1);
  const row = rows[0];
  const now = new Date();
  if (
    !row ||
    row.user.status !== 'ACTIVE' ||
    row.session.revokedAt ||
    row.session.expiresAt.getTime() <= now.getTime()
  ) {
    throw new AuthError('INVALID_REFRESH_TOKEN', 401, 'Seje ni mogoče obnoviti.');
  }

  const currentVersion = row.session.refreshVersion;
  const matchesCurrentVersion = parsed.version === currentVersion;
  const isAllowedConcurrentRetry =
    parsed.version === currentVersion - 1 &&
    row.session.refreshRotatedAt !== null &&
    now.getTime() - row.session.refreshRotatedAt.getTime() <=
      config.AUTH_REFRESH_REUSE_GRACE_SECONDS * 1000;

  if (!matchesCurrentVersion && !isAllowedConcurrentRetry) {
    await db
      .update(adminSessions)
      .set({ revokedAt: now, revokedReason: 'refresh_token_reuse_or_mismatch' })
      .where(and(eq(adminSessions.id, row.session.id), isNull(adminSessions.revokedAt)));
    await writeAuditEvent({
      eventType: 'AUTH_REFRESH_TOKEN_REUSE_DETECTED',
      targetUserId: row.user.id,
      sessionId: row.session.id,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      metadata: { presentedVersion: parsed.version, currentVersion },
    });
    throw new AuthError('INVALID_REFRESH_TOKEN', 401, 'Seje ni mogoče obnoviti.');
  }

  let nextRefreshToken: string;
  if (isAllowedConcurrentRetry) {
    // A parallel request used the immediately previous token. Return the already-current
    // deterministic token instead of revoking the whole session.
    nextRefreshToken = createRefreshToken(row.session.id, currentVersion).token;
  } else {
    if (!secureHashMatches(parsed.secret, row.session.refreshTokenHash)) {
      await db
        .update(adminSessions)
        .set({ revokedAt: now, revokedReason: 'refresh_token_hash_mismatch' })
        .where(and(eq(adminSessions.id, row.session.id), isNull(adminSessions.revokedAt)));
      throw new AuthError('INVALID_REFRESH_TOKEN', 401, 'Seje ni mogoče obnoviti.');
    }

    const nextVersion = currentVersion + 1;
    const rotated = createRefreshToken(row.session.id, nextVersion);
    const updated = await db
      .update(adminSessions)
      .set({
        refreshTokenHash: rotated.secretHash,
        refreshVersion: nextVersion,
        refreshRotatedAt: now,
        lastSeenAt: now,
        ipAddress: context.ipAddress ?? row.session.ipAddress,
        userAgent: context.userAgent?.slice(0, 1000) ?? row.session.userAgent,
      })
      .where(
        and(
          eq(adminSessions.id, row.session.id),
          eq(adminSessions.refreshVersion, currentVersion),
          isNull(adminSessions.revokedAt),
        ),
      )
      .returning({ id: adminSessions.id });

    if (updated.length !== 1) {
      if (!retriedAfterRace) {
        return refreshSessionInternal(refreshToken, context, true);
      }
      throw new AuthError('INVALID_REFRESH_TOKEN', 401, 'Seje ni mogoče obnoviti.');
    }
    nextRefreshToken = rotated.token;
  }

  const access = await signAccessToken({
    userId: row.user.id,
    sessionId: row.session.id,
    email: row.user.email,
  });
  return {
    accessToken: access.token,
    refreshToken: nextRefreshToken,
    accessExpiresAt: access.expiresAt.toISOString(),
    refreshExpiresAt: row.session.expiresAt.toISOString(),
    user: mapAdminUser(row.user),
  };
}

export async function logoutSession(
  refreshToken: string | undefined,
  accessToken: string | undefined,
  context: RequestContext,
): Promise<void> {
  let sessionId: string | null = null;
  if (refreshToken) {
    const parsed = parseRefreshToken(refreshToken);
    if (parsed && refreshTokenMatches(parsed.id, parsed.version, parsed.secret)) {
      sessionId = parsed.id;
    }
  }
  if (!sessionId && accessToken) {
    try {
      sessionId = (await verifyAccessToken(accessToken)).sid;
    } catch {
      sessionId = null;
    }
  }
  if (!sessionId) return;
  const revoked = await db
    .update(adminSessions)
    .set({ revokedAt: new Date(), revokedReason: 'logout' })
    .where(and(eq(adminSessions.id, sessionId), isNull(adminSessions.revokedAt)))
    .returning({ userId: adminSessions.userId, id: adminSessions.id });
  const session = revoked[0];
  if (session) {
    await writeAuditEvent({
      eventType: 'AUTH_LOGOUT',
      actorUserId: session.userId,
      targetUserId: session.userId,
      sessionId: session.id,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });
  }
}

export async function listUserSessions(userId: string, currentSessionId: string): Promise<AdminSession[]> {
  const rows = await db
    .select()
    .from(adminSessions)
    .where(eq(adminSessions.userId, userId))
    .orderBy(desc(adminSessions.createdAt))
    .limit(50);
  return rows.map((row) => mapAdminSession(row, currentSessionId));
}

export async function revokeSession(userId: string, sessionId: string, currentSessionId: string): Promise<void> {
  if (sessionId === currentSessionId) {
    throw new AuthError(
      'CURRENT_SESSION',
      400,
      'Trenutne seje ne moreš preklicati na tej strani.',
    );
  }
  const revoked = await db
    .update(adminSessions)
    .set({ revokedAt: new Date(), revokedReason: 'revoked_by_user' })
    .where(and(eq(adminSessions.id, sessionId), eq(adminSessions.userId, userId)))
    .returning({ id: adminSessions.id });
  if (revoked.length !== 1) {
    throw new AuthError('SESSION_NOT_FOUND', 404, 'Seja ne obstaja.');
  }
  await writeAuditEvent({
    eventType: 'AUTH_SESSION_REVOKED',
    actorUserId: userId,
    targetUserId: userId,
    sessionId,
  });
}

export async function changePassword(input: {
  userId: string;
  currentSessionId: string;
  currentPassword: string;
  newPassword: string;
  context: RequestContext;
}): Promise<void> {
  const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, input.userId)).limit(1);
  const user = rows[0];
  if (!user?.passwordHash || !(await verifyPassword(input.currentPassword, user.passwordHash))) {
    throw new AuthError('INVALID_CURRENT_PASSWORD', 400, 'Trenutno geslo ni pravilno.');
  }
  validatePasswordStrength(input.newPassword, user.email);
  if (await verifyPassword(input.newPassword, user.passwordHash)) {
    throw new AuthError('PASSWORD_REUSED', 400, 'Novo geslo mora biti drugačno od trenutnega.');
  }
  const newHash = await hashPassword(input.newPassword);
  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .update(adminUsers)
      .set({ passwordHash: newHash, passwordChangedAt: now })
      .where(eq(adminUsers.id, user.id));
    await tx
      .update(adminSessions)
      .set({ revokedAt: now, revokedReason: 'password_changed' })
      .where(
        and(
          eq(adminSessions.userId, user.id),
          ne(adminSessions.id, input.currentSessionId),
          isNull(adminSessions.revokedAt),
        ),
      );
  });
  await writeAuditEvent({
    eventType: 'AUTH_PASSWORD_CHANGED',
    actorUserId: user.id,
    targetUserId: user.id,
    sessionId: input.currentSessionId,
    ipAddress: input.context.ipAddress,
    userAgent: input.context.userAgent,
  });
}

export async function inspectInvitation(token: string): Promise<AdminInvitationPreview> {
  const parsed = parseStructuredToken(token);
  if (!parsed) throw new AuthError('INVALID_INVITATION', 400, 'Povabilo ni veljavno.');
  const rows = await db
    .select({ invitation: adminInvitations, user: adminUsers })
    .from(adminInvitations)
    .innerJoin(adminUsers, eq(adminUsers.id, adminInvitations.userId))
    .where(eq(adminInvitations.id, parsed.id))
    .limit(1);
  const row = rows[0];
  if (
    !row ||
    !secureHashMatches(parsed.secret, row.invitation.tokenHash) ||
    row.invitation.usedAt ||
    row.invitation.invalidatedAt ||
    row.invitation.expiresAt.getTime() <= Date.now() ||
    row.user.status !== 'PENDING'
  ) {
    throw new AuthError('INVALID_INVITATION', 400, 'Povabilo ni veljavno ali je poteklo.');
  }
  return {
    email: row.user.email,
    fullName: row.user.fullName,
    expiresAt: row.invitation.expiresAt.toISOString(),
  };
}

export async function activateInvitation(token: string, password: string, context: RequestContext): Promise<void> {
  const parsed = parseStructuredToken(token);
  if (!parsed) throw new AuthError('INVALID_INVITATION', 400, 'Povabilo ni veljavno.');
  const rows = await db
    .select({ invitation: adminInvitations, user: adminUsers })
    .from(adminInvitations)
    .innerJoin(adminUsers, eq(adminUsers.id, adminInvitations.userId))
    .where(eq(adminInvitations.id, parsed.id))
    .limit(1);
  const row = rows[0];
  if (
    !row ||
    !secureHashMatches(parsed.secret, row.invitation.tokenHash) ||
    row.invitation.usedAt ||
    row.invitation.invalidatedAt ||
    row.invitation.expiresAt.getTime() <= Date.now() ||
    row.user.status !== 'PENDING'
  ) {
    throw new AuthError('INVALID_INVITATION', 400, 'Povabilo ni veljavno ali je poteklo.');
  }

  validatePasswordStrength(password, row.user.email);
  const passwordHash = await hashPassword(password);
  const now = new Date();
  await db.transaction(async (tx) => {
    const accepted = await tx
      .update(adminInvitations)
      .set({ usedAt: now })
      .where(
        and(
          eq(adminInvitations.id, row.invitation.id),
          isNull(adminInvitations.usedAt),
          isNull(adminInvitations.invalidatedAt),
          gt(adminInvitations.expiresAt, now),
        ),
      )
      .returning({ id: adminInvitations.id });
    if (accepted.length !== 1) throw new AuthError('INVALID_INVITATION', 400, 'Povabilo ni več veljavno.');

    await tx
      .update(adminUsers)
      .set({
        passwordHash,
        status: 'ACTIVE',
        emailVerifiedAt: now,
        passwordChangedAt: now,
        failedLoginCount: 0,
        lockedUntil: null,
      })
      .where(eq(adminUsers.id, row.user.id));
  });
  await writeAuditEvent({
    eventType: 'ADMIN_ACCOUNT_ACTIVATED',
    actorUserId: row.user.id,
    targetUserId: row.user.id,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });
}

export async function createOrRenewInvitation(input: InviteAdminInput & {
  actorUserId?: string | null | undefined;
}): Promise<{
  user: AdminUser;
  expiresAt: Date;
  activationUrl: string;
  deliveryMode: 'smtp' | 'console';
}> {
  const validated = inviteAdminInputSchema.parse({
    email: input.email,
    fullName: input.fullName,
  });
  const email = normalizeEmail(validated.email);
  const fullName = validated.fullName;
  const now = new Date();
  const expiresAt = addSeconds(now, config.AUTH_INVITE_TTL_SECONDS);
  let user = await findUserByEmail(email);

  if (user?.status === 'ACTIVE') {
    throw new AuthError('USER_EXISTS', 409, 'Aktiven administrator s tem e-poštnim naslovom že obstaja.');
  }

  if (user?.status === 'DISABLED') {
    throw new AuthError('USER_DISABLED', 409, 'Račun je onemogočen. Najprej ga ponovno omogoči.');
  }

  if (!user) {
    const inserted = await db
      .insert(adminUsers)
      .values({
        email,
        fullName,
        status: 'PENDING',
        invitedBy: input.actorUserId ?? null,
      })
      .returning();
    user = inserted[0] ?? null;
  } else {
    const updated = await db
      .update(adminUsers)
      .set({ fullName, invitedBy: input.actorUserId ?? user.invitedBy })
      .where(eq(adminUsers.id, user.id))
      .returning();
    user = updated[0] ?? user;
  }
  if (!user) throw new Error('Could not create admin user.');

  const invitationId = randomUUID();
  const token = createStructuredToken(invitationId);
  await db.transaction(async (tx) => {
    await tx
      .update(adminInvitations)
      .set({ invalidatedAt: now })
      .where(
        and(
          eq(adminInvitations.userId, user!.id),
          isNull(adminInvitations.usedAt),
          isNull(adminInvitations.invalidatedAt),
        ),
      );
    await tx.insert(adminInvitations).values({
      id: invitationId,
      userId: user!.id,
      tokenHash: token.secretHash,
      expiresAt,
      createdBy: input.actorUserId ?? null,
    });
  });

  const activationUrl = `${config.AUTH_PUBLIC_URL.replace(/\/$/, '')}/auth/invite?token=${encodeURIComponent(token.token)}`;
  let deliveryMode: 'smtp' | 'console';
  try {
    deliveryMode = await sendAdminInvitation({
      email: user.email,
      fullName: user.fullName,
      activationUrl,
      expiresHours: Math.ceil(config.AUTH_INVITE_TTL_SECONDS / 3600),
    });
    await db
      .update(adminInvitations)
      .set({ sentAt: new Date(), sendError: null })
      .where(eq(adminInvitations.id, invitationId));
  } catch (error) {
    await db
      .update(adminInvitations)
      .set({ sendError: (error instanceof Error ? error.message : 'Mail delivery failed.').slice(0, 1000) })
      .where(eq(adminInvitations.id, invitationId));
    throw new AuthError('INVITATION_DELIVERY_FAILED', 503, 'Povabila ni bilo mogoče poslati.');
  }

  await writeAuditEvent({
    eventType: 'ADMIN_INVITED',
    actorUserId: input.actorUserId ?? null,
    targetUserId: user.id,
    metadata: { deliveryMode },
  });
  return { user: mapAdminUser(user), expiresAt, activationUrl, deliveryMode };
}
