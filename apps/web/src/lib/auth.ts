import 'server-only';

import { createHash } from 'node:crypto';
import { users } from '@sq/core/schema';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';

import { getDb } from '@/db';

import { clearAttempts, countAttempt } from './login-limit';
import { hashPassword, verifyPassword } from './password';
import { SESSION_COOKIE, SESSION_SECONDS, signSession, verifySession } from './token';

const passwordTag = (passwordHash: string) =>
  createHash('sha256').update(passwordHash).digest('base64url').slice(0, 22);

export type SignInResult = { status: 'ok' | 'wrong' } | { status: 'blocked'; minutes: number };

/** Checks the login details and, if they match, sets the session cookie. */
export async function signIn(username: string, password: string): Promise<SignInResult> {
  // Count the attempt before checking it, so parallel requests can't get past the limit.
  const minutes = await countAttempt();
  if (minutes) return { status: 'blocked', minutes };

  const [user] = await getDb().select().from(users).where(eq(users.username, username)).limit(1);
  if (!user) {
    // Do the same work as a real check, so response time doesn't reveal whether the username exists.
    await hashPassword(password);
    return { status: 'wrong' };
  }
  if (!(await verifyPassword(password, user.passwordHash))) return { status: 'wrong' };

  const token = await signSession({
    userId: user.id,
    passwordTag: passwordTag(user.passwordHash),
  });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_SECONDS,
  });
  await clearAttempts();
  return { status: 'ok' };
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
}

/**
 * Returns the signed-in owner, or redirects to the login page. Call this in every page,
 * Server Action and API route that reads or changes data; the proxy is only a first check.
 */
export const requireOwner = cache(async () => {
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) redirect('/login');

  const [user] = await getDb().select().from(users).where(eq(users.id, session.userId)).limit(1);
  if (!user || passwordTag(user.passwordHash) !== session.passwordTag) redirect('/login');

  return { id: user.id, username: user.username };
});
