import 'server-only';

import * as schema from '@sq/core/schema';
import { drizzle } from 'drizzle-orm/libsql';

const connect = () =>
  drizzle({
    connection: {
      url: process.env.TURSO_DATABASE_URL!,
      authToken: process.env.TURSO_AUTH_TOKEN,
    },
    schema,
  });

let db: ReturnType<typeof connect> | undefined;

/** Connects on first use, so builds don't need database credentials. */
export function getDb() {
  return (db ??= connect());
}
