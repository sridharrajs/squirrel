import { SignJWT, jwtVerify } from 'jose';

/** Session cookie name. */
export const SESSION_COOKIE = 'sq_session';
export const SESSION_SECONDS = 30 * 24 * 60 * 60;

export type Session = {
  userId: number;
  /** Fingerprint of the password hash, so changing the password ends existing sessions. */
  passwordTag: string;
};

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET must be set to at least 32 characters');
  }
  return new TextEncoder().encode(secret);
}

export function signSession({ userId, passwordTag }: Session) {
  return new SignJWT({ pwd: passwordTag })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(secretKey());
}

/** Checks the signature and expiry only. Use `requireOwner()` to protect data. */
export async function verifySession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  const key = secretKey();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || typeof payload.pwd !== 'string') return null;
    return { userId, passwordTag: payload.pwd };
  } catch {
    return null;
  }
}
