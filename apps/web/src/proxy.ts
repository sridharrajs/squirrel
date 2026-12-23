import { NextResponse, type NextRequest } from 'next/server';

import { SESSION_COOKIE, verifySession } from '@/lib/token';

/** Sends signed-out visitors to the login page. Pages still call `requireOwner()` themselves. */
export async function proxy(request: NextRequest) {
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  return session ? NextResponse.next() : NextResponse.redirect(new URL('/login', request.url));
}

export const config = {
  matcher: ['/((?!login$|_next/static|_next/image|favicon.ico$).*)'],
};
