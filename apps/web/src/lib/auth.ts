import 'server-only';

import { createHash } from 'node:crypto';
import { users } from '@sq/core/schema';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';

import { getDb } from '@/db';

import { hashPassword, verifyPassword } from './password';
import { SESSION_COOKIE, SESSION_SECONDS, signSession, verifySession } from './token';

const passwordTag = (passwordHash: string) =>
  createHash('sha256').update(passwordHash).digest('base64url').slice(0, 22);

/** Checks the login details and, if they match, sets the session cookie. */
export async function signIn(username: string, password: string) {
  const [user] = await getDb().select().from(users).where(eq(users.username, username)).limit(1);
  if (!user) {
    // Do the same work as a real check, so response time doesn't reveal whether the username exists.
    await hashPassword(password);
    return false;
  }
  if (!(await verifyPassword(password, user.passwordHash))) return false;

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
  return true;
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
