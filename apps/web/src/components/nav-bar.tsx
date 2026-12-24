import Link from 'next/link';
import { Suspense } from 'react';

import { requireOwner } from '@/lib/auth';

const avatarClass =
  'flex size-8 items-center justify-center rounded-full bg-zinc-200 text-sm font-medium dark:bg-zinc-800';

export function NavBar() {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <nav className="flex h-14 items-center justify-between px-4 sm:px-6">
        {/* Placeholder until there's a logo. */}
        <Link href="/" className="text-lg font-semibold">
          squirrel
        </Link>
        <Suspense fallback={<span className={avatarClass} />}>
          <Avatar />
        </Suspense>
      </nav>
    </header>
  );
}

/** The first letter of the owner's username. */
async function Avatar() {
  const { username } = await requireOwner();

  return (
    <span role="img" aria-label={username} title={username} className={avatarClass}>
      {[...username][0].toUpperCase()}
    </span>
  );
}
