import { eq, sql } from 'drizzle-orm';
import { createOrRenewInvitation } from '../auth/service.js';
import { config } from '../config.js';
import { closeDatabase, db } from '../db/client.js';
import { adminUsers } from '../db/schema.js';

function argument(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function hasFlag(name: string): boolean {
  return process.argv.includes(`--${name}`);
}

async function run(): Promise<void> {
  const email = argument('email');
  const fullName = argument('name');
  if (!email || !fullName) {
    throw new Error(
      'Usage: npm run admin:bootstrap -- --email "admin@example.com" --name "Admin Name"',
    );
  }

  const activeRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(adminUsers)
    .where(eq(adminUsers.status, 'ACTIVE'));
  const activeCount = Number(activeRows[0]?.count ?? 0);

  if (activeCount > 0 && !hasFlag('allow-additional')) {
    throw new Error(
      'An active administrator already exists. Invite additional admins from /admin/users. ' +
        'For emergency recovery only, rerun with --allow-additional.',
    );
  }

  const result = await createOrRenewInvitation({ email, fullName, actorUserId: null });
  console.log('\nBootstrap admin invitation created.');
  console.log(`User: ${result.user.email}`);
  console.log(`Expires: ${result.expiresAt.toISOString()}`);
  console.log(`Delivery: ${result.deliveryMode}`);
  if (config.AUTH_DEBUG_LINKS || result.deliveryMode === 'console') {
    console.log(`Activation URL: ${result.activationUrl}`);
  } else {
    console.log('Activation URL was sent by email and is intentionally not printed.');
  }
  console.log('');
}

run()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
