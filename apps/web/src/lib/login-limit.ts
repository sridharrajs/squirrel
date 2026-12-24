import 'server-only';

import { isIPv6 } from 'node:net';
import { loginAttempts } from '@sq/core/schema';
import { eq, lte, sql } from 'drizzle-orm';
import { headers } from 'next/headers';

import { getDb } from '@/db';

const MAX_ATTEMPTS = 5;
const WINDOW_MINUTES = 15;
const WINDOW_MS = WINDOW_MINUTES * 60_000;

/** IPv6 users usually control a whole /64 network, so count that as one address. */
function toNetwork(ip: string) {
  if (!isIPv6(ip) || ip.includes('.')) return ip;
  const [head, tail] = ip.split('::');
  const start = head ? head.split(':') : [];
  const end = tail ? tail.split(':') : [];
  const zeros = Array<string>(8 - start.length - end.length).fill('0');
  const groups = [...start, ...zeros, ...end].slice(0, 4);
  return `${groups.map((group) => parseInt(group, 16).toString(16)).join(':')}::/64`;
}

/** Vercel overwrites `x-forwarded-for`, so visitors can't fake it there. */
async function currentAddress() {
  const forwarded = (await headers()).get('x-forwarded-for');
  return toNetwork(forwarded?.split(',')[0].trim() || 'unknown');
}

/** Counts a login attempt. Returns the minutes left to wait if there have been too many, or 0. */
export async function countAttempt() {
  const db = getDb();
  const now = Date.now();
  const [, [row]] = await db.batch([
    db.delete(loginAttempts).where(lte(loginAttempts.firstAttemptAt, new Date(now - WINDOW_MS))),
    db
      .insert(loginAttempts)
      .values({ address: await currentAddress(), attempts: 1, firstAttemptAt: new Date(now) })
      .onConflictDoUpdate({
        target: loginAttempts.address,
        set: { attempts: sql`${loginAttempts.attempts} + 1` },
      })
      .returning(),
  ]);
  if (row.attempts <= MAX_ATTEMPTS) return 0;
  return Math.max(1, Math.ceil((row.firstAttemptAt.getTime() + WINDOW_MS - now) / 60_000));
}

export async function clearAttempts() {
  await getDb()
    .delete(loginAttempts)
    .where(eq(loginAttempts.address, await currentAddress()));
}
