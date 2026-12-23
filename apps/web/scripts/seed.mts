/**
 * Creates the owner account, or changes its username and password if it already exists.
 * There is no signup page, so this is the only way to create the account.
 */
import { existsSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';

import { users } from '@sq/core/schema/server';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/libsql';

import { hashPassword } from '../src/lib/password';

const MIN_PASSWORD_LENGTH = 12;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const url = process.env.TURSO_DATABASE_URL;
if (!url) fail('Set TURSO_DATABASE_URL (and TURSO_AUTH_TOKEN) in apps/web/.env.local first.');
if (!process.stdin.isTTY) fail('Run this in a terminal: it asks for the password.');

let hidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const prompt = createInterface({ input: process.stdin, output, terminal: true });
prompt.on('SIGINT', () => {
  process.stdout.write('\n');
  fail('Cancelled. Nothing was changed.');
});

async function askHidden(question: string) {
  process.stdout.write(question);
  hidden = true;
  const answer = await prompt.question('');
  hidden = false;
  process.stdout.write('\n');
  return answer;
}

const db = drizzle({ connection: { url, authToken: process.env.TURSO_AUTH_TOKEN } });
console.log(`Database: ${url.split('?')[0]}`);

const [owner] = await db
  .select()
  .from(users)
  .limit(1)
  .catch((error) => {
    const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error;
    return fail(`Couldn't read the users table. Have you run db:migrate?\n${cause}`);
  });
console.log(owner ? `Updating the owner account "${owner.username}".` : 'Creating the owner account.');

const username =
  (await prompt.question(owner ? `Username (${owner.username}): ` : 'Username: ')).trim() ||
  owner?.username;
if (!username) fail('A username is required.');

const password = await askHidden('Password: ');
if (password.length < MIN_PASSWORD_LENGTH) {
  fail(`Use at least ${MIN_PASSWORD_LENGTH} characters. Nothing was changed.`);
}
if (password !== (await askHidden('Repeat password: '))) {
  fail("The passwords don't match. Nothing was changed.");
}
prompt.close();

const passwordHash = await hashPassword(password);
if (owner) {
  await db.update(users).set({ username, passwordHash }).where(eq(users.id, owner.id));
} else {
  await db.insert(users).values({ username, passwordHash });
}
console.log(owner ? 'Owner account updated. Existing logins have ended.' : 'Owner account created.');
